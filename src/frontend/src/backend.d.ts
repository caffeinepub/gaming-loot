import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UserProfileView {
    completedTasks: Array<bigint>;
    coins: bigint;
    multiDayTaskProgress: Array<[bigint, MultiDayProgress]>;
    email: string;
    lastGamePlayTimes: Array<bigint>;
}
export interface TaskCompleteResult {
    coinsRewarded: bigint;
    newBalance: bigint;
}
export interface Task {
    id: bigint;
    title: string;
    coinReward: bigint;
    taskType: TaskType;
}
export interface MultiDayProgress {
    day0: boolean;
    day1: boolean;
    day2: boolean;
    day3: boolean;
}
export enum TaskType {
    game = "game",
    sponsored = "sponsored",
    multiday = "multiday"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addNewRewardToTier(tierName: string, newCodes: Array<string>): Promise<void>;
    addRewardTier(name: string, coinCost: bigint, codes: Array<string>): Promise<void>;
    addTask(title: string, coinReward: bigint, taskType: TaskType): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    completeMultidayTask(taskId: bigint, day: bigint): Promise<TaskCompleteResult>;
    completeTask(taskId: bigint): Promise<TaskCompleteResult>;
    getAllTasks(): Promise<Array<Task>>;
    getCallerUserProfile(): Promise<UserProfileView | null>;
    getCallerUserRole(): Promise<UserRole>;
    getProfile(): Promise<UserProfileView>;
    getUserProfile(user: Principal): Promise<UserProfileView | null>;
    initializeTasksAndRewards(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    playGame(): Promise<TaskCompleteResult>;
    redeemTier(tierName: string): Promise<string>;
    register(email: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfileView): Promise<void>;
}
