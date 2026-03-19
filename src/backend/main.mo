import Text "mo:core/Text";
import Blob "mo:core/Blob";
import Int "mo:core/Int";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  type MultiDayProgress = {
    day0 : Bool;
    day1 : Bool;
    day2 : Bool;
    day3 : Bool;
  };

  public type UserProfile = {
    email : Text;
    coins : Nat;
    completedTasks : [Nat];
    multiDayTaskProgress : Map.Map<Nat, MultiDayProgress>;
    lastGamePlayTimes : [Nat];
  };

  public type UserProfileView = {
    email : Text;
    coins : Nat;
    completedTasks : [Nat];
    lastGamePlayTimes : [Nat];
    multiDayTaskProgress : [(Nat, MultiDayProgress)];
  };

  type TaskType = {
    #sponsored;
    #game;
    #multiday;
  };

  type Task = {
    id : Nat;
    title : Text;
    coinReward : Nat;
    taskType : TaskType;
  };

  type TaskRewardTier = {
    name : Text;
    coinCost : Nat;
    codes : [Text];
  };

  let userProfiles = Map.empty<Blob, UserProfile>();
  let tasks = Map.empty<Nat, Task>();
  var nextTaskId = 0;
  let rewardTiers = Map.empty<Text, TaskRewardTier>();

  module Task {
    func taskTypeOrder(type1 : TaskType, type2 : TaskType) : Order.Order {
      switch (type1, type2) {
        case (#sponsored, #sponsored) { #equal };
        case (#sponsored, _) { #less };
        case (#game, #game) { #equal };
        case (#game, #multiday) { #less };
        case (#game, #sponsored) { #greater };
        case (#multiday, #multiday) { #equal };
        case (#multiday, _) { #greater };
      };
    };
    public func compare(task1 : Task, task2 : Task) : Order.Order {
      switch (Int.compare(task1.coinReward, task2.coinReward)) {
        case (#equal) {
          switch (Text.compare(task1.title, task2.title)) {
            case (#equal) {
              taskTypeOrder(task1.taskType, task2.taskType);
            };
            case (order) { order };
          };
        };
        case (order) { order };
      };
    };
  };

  func ensureProfileExists(caller : Principal) : UserProfile {
    let callerBytes = caller.toBlob();
    switch (userProfiles.get(callerBytes)) {
      case (null) { Runtime.trap("This user is not registered.") };
      case (?profile) { profile };
    };
  };

  func convertUserProfileToView(profile : UserProfile) : UserProfileView {
    {
      email = profile.email;
      coins = profile.coins;
      completedTasks = profile.completedTasks;
      lastGamePlayTimes = profile.lastGamePlayTimes;
      multiDayTaskProgress = profile.multiDayTaskProgress.toArray();
    };
  };

  func updateProfile(caller : Principal, profile : UserProfile) {
    let callerBytes = caller.toBlob();
    userProfiles.add(callerBytes, profile);
  };

  public type TaskCompleteResult = {
    coinsRewarded : Nat;
    newBalance : Nat;
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Required profile management functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfileView {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    switch (userProfiles.get(caller.toBlob())) {
      case (null) { null };
      case (?profile) { ?convertUserProfileToView(profile) };
    };
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfileView {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    switch (userProfiles.get(user.toBlob())) {
      case (null) { null };
      case (?profile) { ?convertUserProfileToView(profile) };
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfileView) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    let newProfile : UserProfile = {
      email = profile.email;
      coins = profile.coins;
      completedTasks = profile.completedTasks;
      lastGamePlayTimes = profile.lastGamePlayTimes;
      multiDayTaskProgress = Map.fromArray<Nat, MultiDayProgress>(profile.multiDayTaskProgress);
    };
    userProfiles.add(caller.toBlob(), newProfile);
  };

  public shared ({ caller }) func register(email : Text) : async () {
    if (userProfiles.containsKey(caller.toBlob())) { Runtime.trap("User already registered!") };
    let profile : UserProfile = {
      email;
      coins = 0;
      completedTasks = [];
      multiDayTaskProgress = Map.empty<Nat, MultiDayProgress>();
      lastGamePlayTimes = [];
    };
    userProfiles.add(caller.toBlob(), profile);
  };

  public query ({ caller }) func getProfile() : async UserProfileView {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    convertUserProfileToView(ensureProfileExists(caller));
  };

  public shared ({ caller }) func completeTask(taskId : Nat) : async TaskCompleteResult {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can complete tasks");
    };
    let profile = ensureProfileExists(caller);
    switch (tasks.get(taskId)) {
      case (null) { Runtime.trap("Task does not exist") };
      case (?task) {
        let alreadyCompleted = profile.completedTasks.findIndex(func(id) { id == taskId }) != null;
        if (alreadyCompleted) { Runtime.trap("Task already completed") };
        let newProfile = {
          profile with
          coins = profile.coins + task.coinReward;
          completedTasks = profile.completedTasks.concat([taskId]);
        };
        updateProfile(caller, newProfile);
        { coinsRewarded = task.coinReward; newBalance = newProfile.coins };
      };
    };
  };

  func ensureDayValid(day : Nat) {
    if (day >= 4) { Runtime.trap("Invalid day") };
  };

  public shared ({ caller }) func completeMultidayTask(taskId : Nat, day : Nat) : async TaskCompleteResult {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can complete tasks");
    };
    ensureDayValid(day);
    let profile = ensureProfileExists(caller);
    switch (tasks.get(taskId)) {
      case (null) { Runtime.trap("Task does not exist") };
      case (?task) {
        switch (task.taskType) {
          case (#multiday) {};
          case (_) { Runtime.trap("Task is not a multiday task") };
        };
        let idExists = profile.multiDayTaskProgress.containsKey(taskId);
        var day0 = false;
        var day1 = false;
        var day2 = false;
        var day3 = false;
        if (idExists) {
          switch (profile.multiDayTaskProgress.get(taskId)) {
            case (null) {};
            case (?currentProgress) {
              day0 := currentProgress.day0;
              day1 := currentProgress.day1;
              day2 := currentProgress.day2;
              day3 := currentProgress.day3;
            };
          };
        };
        switch (day) {
          case (0) {
            if (day0) { Runtime.trap("Day already completed") };
            day0 := true;
          };
          case (1) {
            if (day1) { Runtime.trap("Day already completed") };
            day1 := true;
          };
          case (2) {
            if (day2) { Runtime.trap("Day already completed") };
            day2 := true;
          };
          case (3) {
            if (day3) { Runtime.trap("Day already completed") };
            day3 := true;
          };
          case (_) { Runtime.trap("Invalid day value: " # day.toText()) };
        };
        let newProgress = { day0; day1; day2; day3 };
        profile.multiDayTaskProgress.add(taskId, newProgress);

        let newProfile = {
          profile with
          coins = profile.coins + task.coinReward;
        };
        updateProfile(caller, newProfile);
        { coinsRewarded = task.coinReward; newBalance = newProfile.coins };
      };
    };
  };

  public shared ({ caller }) func playGame() : async TaskCompleteResult {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can play games");
    };
    let profile = ensureProfileExists(caller);
    let coinsRewarded = 10;
    let newProfile = {
      profile with
      coins = profile.coins + coinsRewarded;
      lastGamePlayTimes = profile.lastGamePlayTimes.concat([]);
    };
    updateProfile(caller, newProfile);
    { coinsRewarded; newBalance = newProfile.coins };
  };

  public shared ({ caller }) func initializeTasksAndRewards() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can initialize tasks and rewards");
    };
    let sponsoredTask : Task = {
      id = 0;
      title = "Sponsored Task";
      coinReward = 50;
      taskType = #sponsored;
    };
    let gameTask : Task = {
      id = 1;
      title = "Game Task";
      coinReward = 20;
      taskType = #game;
    };
    let multiDayTask : Task = {
      id = 2;
      title = "Multi-day Task";
      coinReward = 10;
      taskType = #multiday;
    };

    tasks.add(sponsoredTask.id, sponsoredTask);
    tasks.add(gameTask.id, gameTask);
    tasks.add(multiDayTask.id, multiDayTask);
    nextTaskId += 3;

    let starterTier : TaskRewardTier = {
      name = "Starter Tier";
      coinCost = 100;
      codes = ["CODE1", "CODE2", "CODE3"];
    };

    rewardTiers.add(starterTier.name, starterTier);
  };

  public query ({ caller }) func getAllTasks() : async [Task] {
    tasks.values().toArray().sort();
  };

  func redeemRewardTier(caller : Principal, tierName : Text) : async Text {
    let profile = ensureProfileExists(caller);
    switch (rewardTiers.get(tierName)) {
      case (null) { Runtime.trap("Reward tier does not exist") };
      case (?tier) {
        if (profile.coins < tier.coinCost) { Runtime.trap("Not enough coins to redeem") };
        if (tier.codes.size() == 0) { Runtime.trap("No codes available for this tier") };
        let code = tier.codes[0];
        let remainingCodes = tier.codes.sliceToArray(1, tier.codes.size());
        let updatedTier = {
          tier with codes = remainingCodes;
        };
        rewardTiers.add(tierName, updatedTier);

        let newProfile = {
          profile with
          coins = profile.coins - tier.coinCost;
        };
        updateProfile(caller, newProfile);
        code;
      };
    };
  };

  public shared ({ caller }) func redeemTier(tierName : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can redeem rewards");
    };
    await redeemRewardTier(caller, tierName);
  };

  public shared ({ caller }) func addRewardTier(name : Text, coinCost : Int, codes : [Text]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add reward tiers");
    };
    if (coinCost <= 0) { Runtime.trap("Coin cost must be positive") };
    let tier : TaskRewardTier = {
      name;
      coinCost = coinCost.toNat();
      codes;
    };
    rewardTiers.add(name, tier);
  };

  public shared ({ caller }) func addNewRewardToTier(tierName : Text, newCodes : [Text]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add codes to reward tiers");
    };
    switch (rewardTiers.get(tierName)) {
      case (null) { Runtime.trap("Tier does not exist") };
      case (?tier) {
        let updatedCodes = tier.codes.concat(newCodes);
        let updatedTier = {
          tier with codes = updatedCodes;
        };
        rewardTiers.add(tierName, updatedTier);
      };
    };
  };

  public shared ({ caller }) func addTask(title : Text, coinReward : Int, taskType : TaskType) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add tasks");
    };
    if (coinReward <= 0) { Runtime.trap("Coin reward must be positive") };
    let task : Task = {
      id = nextTaskId;
      title;
      coinReward = coinReward.toNat();
      taskType;
    };
    tasks.add(nextTaskId, task);
    nextTaskId += 1;
  };
};
