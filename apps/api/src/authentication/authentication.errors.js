export class AuthenticationError extends Error {
    statusCode;
    code;
    retryAfterSeconds;
    constructor(statusCode, code, message, retryAfterSeconds) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.retryAfterSeconds = retryAfterSeconds;
        this.name = 'AuthenticationError';
    }
}
