"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PasswordService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const config_1 = require("../../../config");
/**
 * Password Service
 * Single Responsibility: Handles all password operations
 */
class PasswordService {
    saltRounds;
    constructor() {
        this.saltRounds = config_1.env.bcryptSaltRounds;
    }
    async hash(password) {
        return bcryptjs_1.default.hash(password, this.saltRounds);
    }
    async compare(password, hash) {
        return bcryptjs_1.default.compare(password, hash);
    }
    validate(password) {
        const errors = [];
        if (password.length < 8) {
            errors.push('كلمة المرور يجب أن تكون 8 أحرف على الأقل');
        }
        if (!/[A-Z]/.test(password)) {
            errors.push('يجب أن تحتوي على حرف كبير واحد على الأقل');
        }
        if (!/[a-z]/.test(password)) {
            errors.push('يجب أن تحتوي على حرف صغير واحد على الأقل');
        }
        if (!/[0-9]/.test(password)) {
            errors.push('يجب أن تحتوي على رقم واحد على الأقل');
        }
        return {
            isValid: errors.length === 0,
            errors,
        };
    }
}
exports.PasswordService = PasswordService;
//# sourceMappingURL=PasswordService.js.map