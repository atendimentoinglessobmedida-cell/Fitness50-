import type {ProductData} from './productWeek';
export type ExerciseRow = string[];
export type WorkoutPlan = ExerciseRow[][];
export type WeekRecord = {
  savedAt?: string;
  activityType?: string;
  duration?: string;
  distance?: string;
  notes?: string;
  effort?: number|null;
  extras?: ExtraExercise[];
  // Historical exercise metrics are stored as flat, index-suffixed keys.
  [key: string]: any;
};
export interface ExtraExercise {name?: string; reps?: string; load?: string; notes?: string}
export interface ExtraActivity {date:string; type:string; week?:string; day?:number; minutes:number; notes?:string; savedAt?:string}
export interface HealthMetric {name:string; date:string; value:string; unit:string; category:string; notes?:string}
export interface RunRecord {completed?:boolean; savedAt?:string; duration?:string; distance?:string; notes?:string; [key:string]:any}
export interface Challenge {logs:Record<string,RunRecord>; moveToFriday:Record<string,boolean>}
export interface Activity {date:string; name:string; type:string; duration:number; notes:string; details:WeekRecord | ExtraActivity | RunRecord}
export interface FitnessState {
 holiday2026Applied?: Record<string,boolean>;
 productV2?:ProductData;
 weeks: Record<string, Record<number,WeekRecord>>;
 weekPlans: Record<string,WorkoutPlan>;
 proposals: Record<string,{plan:WorkoutPlan;message:string}>;
 extraActivities: ExtraActivity[];
 healthTracking: HealthMetric[];
 challenge10k: Challenge;
 progression: {sessions:number;minutes:number;distanceKm:number;byExercise:Record<string,{reps:string;load:string;date:string}>;consolidated:string[]};
 profile?: Record<string,string>;
 labs?: {date:string;name:string;value:string;unit:string;notes?:string;reference?:string}[];
 bluefitClasses?: {name:string;day:string;time:string}[];
 // Release flags and historical keys remain available to old backups.
 [key:string]: any;
}
