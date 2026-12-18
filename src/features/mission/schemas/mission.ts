import { isSameMinute, startOfToday } from 'date-fns';
import * as z from 'zod';
import { MISSION_ASSIGNEE_SCOPE, MISSION_TYPE } from '../constants';
import { toDueAt } from '../utils';

export const MAX_MISSION_FILES = 5;
export const MAX_MISSION_FILE_SIZE = 5 * 1024 * 1024;

const fileSchema = z
  .instanceof(File)
  .refine((file) => file.size <= MAX_MISSION_FILE_SIZE, 'Tệp không được vượt quá 5 MB');

export const missionFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Vui lòng nhập tiêu đề nhiệm vụ')
      .max(255, 'Tiêu đề không quá 255 ký tự'),
    content: z.string().trim().min(1, 'Vui lòng nhập nội dung nhiệm vụ'),
    type: z.enum(MISSION_TYPE),
    assigneeScope: z.enum(MISSION_ASSIGNEE_SCOPE),
    // Id nhân viên, chỉ dùng khi assigneeScope = 'users'
    assigneeUserIds: z.array(z.number()),
    deadlineDate: z.date().optional(),
    // Định dạng HH:mm
    deadlineTime: z.string(),
    files: z.array(fileSchema).max(MAX_MISSION_FILES, `Tối đa ${MAX_MISSION_FILES} tệp`)
  })
  .superRefine((values, ctx) => {
    if (
      values.assigneeScope === MISSION_ASSIGNEE_SCOPE.USERS &&
      values.assigneeUserIds.length === 0
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['assigneeUserIds'],
        message: 'Vui lòng chọn ít nhất một nhân viên'
      });
    }
    if (values.deadlineTime && !values.deadlineDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['deadlineDate'],
        message: 'Vui lòng chọn ngày hạn'
      });
    }
  });

export type MissionFormValues = z.infer<typeof missionFormSchema>;

// Form sửa nhiệm vụ: chỉ gồm tiêu đề, nội dung và hạn
export const missionEditFormSchema = z
  .object({
    title: missionFormSchema.shape.title,
    content: missionFormSchema.shape.content,
    assigneeUserIds: z.array(z.number()).min(1, 'Vui lòng chọn ít nhất một nhân viên'),
    deadlineDate: z.date().optional(),
    // Định dạng HH:mm
    deadlineTime: z.string()
  })
  .superRefine((values, ctx) => {
    // Hạn là bắt buộc: phải chọn ngày
    if (!values.deadlineDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['deadlineDate'],
        message: 'Vui lòng chọn ngày hạn'
      });
    }
  });

export type MissionEditFormValues = z.infer<typeof missionEditFormSchema>;

// Hạn không được ở quá khứ. Khi sửa, giữ nguyên hạn cũ (`currentDueAt`) thì vẫn hợp lệ dù đã quá hạn
export function getMissionEditFormSchema(currentDueAt?: Date) {
  return missionEditFormSchema.superRefine((values, ctx) => {
    if (!values.deadlineDate) return;

    const dueAt = new Date(toDueAt(values.deadlineDate, values.deadlineTime));
    if (currentDueAt && isSameMinute(dueAt, currentDueAt)) return;

    if (values.deadlineDate < startOfToday()) {
      ctx.addIssue({
        code: 'custom',
        path: ['deadlineDate'],
        message: 'Hạn không được ở quá khứ'
      });
      return;
    }
    // Chưa nhập giờ thì chỉ so theo ngày, vì giờ mặc định 00:00 luôn nhỏ hơn hiện tại
    if (values.deadlineTime && dueAt < new Date()) {
      ctx.addIssue({
        code: 'custom',
        path: ['deadlineTime'],
        message: 'Giờ hạn phải sau thời điểm hiện tại'
      });
    }
  });
}

// Hạn (ngày + giờ HH:mm) đang ở quá khứ do ngày hay do giờ; chưa nhập giờ thì chỉ so theo ngày
function getPastDueField(date: Date, time: string): 'date' | 'time' | undefined {
  if (date < startOfToday()) return 'date';
  if (time && new Date(toDueAt(date, time)) < new Date()) return 'time';
  return undefined;
}

// Số dòng tối đa của form "Mỗi người một việc"
export const MAX_EACH_PERSON_ROWS = 50;

// Một dòng của form "Mỗi người một việc"
const eachPersonRowSchema = z
  .object({
    // Khoá ổn định để render danh sách khi thêm, nhân bản, xoá dòng
    id: z.string(),
    assigneeUserId: z.number().optional(),
    title: z.string().trim().min(1, 'Nhập tiêu đề').max(255, 'Tiêu đề không quá 255 ký tự'),
    content: z.string().trim().min(1, 'Nhập nội dung'),
    // Hạn riêng, không nhập thì dùng hạn chung
    dueDate: z.date().optional(),
    // Định dạng HH:mm
    dueTime: z.string()
  })
  .superRefine((row, ctx) => {
    if (row.assigneeUserId === undefined) {
      ctx.addIssue({ code: 'custom', path: ['assigneeUserId'], message: 'Chọn nhân viên' });
    }
    if (row.dueTime && !row.dueDate) {
      ctx.addIssue({ code: 'custom', path: ['dueDate'], message: 'Chọn ngày' });
    }
  });

// Form tạo nhiệm vụ "Mỗi người một việc": hạn chung và danh sách dòng (mỗi dòng một người, một việc)
export const missionEachPersonFormSchema = z
  .object({
    deadlineDate: z.date().optional(),
    // Định dạng HH:mm
    deadlineTime: z.string(),
    rows: z
      .array(eachPersonRowSchema)
      .min(1, 'Thêm ít nhất một dòng')
      .max(MAX_EACH_PERSON_ROWS, `Tối đa ${MAX_EACH_PERSON_ROWS} dòng`)
  })
  .superRefine((values, ctx) => {
    if (!values.deadlineDate) {
      ctx.addIssue({ code: 'custom', path: ['deadlineDate'], message: 'Vui lòng chọn ngày hạn' });
    } else {
      const past = getPastDueField(values.deadlineDate, values.deadlineTime);
      if (past === 'date') {
        ctx.addIssue({
          code: 'custom',
          path: ['deadlineDate'],
          message: 'Hạn không được ở quá khứ'
        });
      } else if (past === 'time') {
        ctx.addIssue({
          code: 'custom',
          path: ['deadlineTime'],
          message: 'Giờ hạn phải sau thời điểm hiện tại'
        });
      }
    }
    // Dòng có hạn riêng mà thiếu giờ thì lấy giờ của hạn chung (giống lúc gửi)
    values.rows.forEach((row, index) => {
      if (row.dueDate && getPastDueField(row.dueDate, row.dueTime || values.deadlineTime)) {
        ctx.addIssue({
          code: 'custom',
          path: ['rows', index, 'dueDate'],
          message: 'Hạn không được ở quá khứ'
        });
      }
    });
  });

export type MissionEachPersonFormValues = z.infer<typeof missionEachPersonFormSchema>;
export type MissionEachPersonRow = MissionEachPersonFormValues['rows'][number];
