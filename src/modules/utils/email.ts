
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

export const sendVerificationEmail = async (
    email: string,
    code: string
): Promise<void> => {
    await transporter.sendMail({
        from: process.env.EMAIL_FROM || process.env.SMTP_USER,
        to: email,
        subject: "Social App - Verification Code",
        text: `Your verification code is: ${code}. It expires in 10 minutes.`
    });
};

export const sendPasswordResetEmail = async (
    email: string,
    code: string
): Promise<void> => {
    await transporter.sendMail({
        from: process.env.EMAIL_FROM || process.env.SMTP_USER,
        to: email,
        subject: "Social App - Password Reset",
        text: `Your password reset code is: ${code}. It expires in 10 minutes.`
    });
};
