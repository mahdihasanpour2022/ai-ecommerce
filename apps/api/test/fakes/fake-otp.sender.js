export class FakeOtpSender {
    outcome;
    commands = [];
    constructor(outcome = { status: 'ACCEPTED' }) {
        this.outcome = outcome;
    }
    // فرمان‌ها را بدون ارسال شبکه ثبت و نتیجه قابل‌کنترل تست را برمی‌گرداند.
    async send(command) {
        this.commands.push({ ...command });
        return this.outcome;
    }
    setOutcome(outcome) {
        this.outcome = outcome;
    }
}
