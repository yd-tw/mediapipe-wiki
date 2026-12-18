import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { genericOAuth } from "better-auth/plugins/generic-oauth";
import prisma from "@/lib/prisma";
// import { sendEmail } from "./email";

export const auth = betterAuth({
  baseURL: {
    allowedHosts: ["localhost:3000", "*.vercel.app", "mediapipe-wiki.ydtw.net"],
    protocol: process.env.NODE_ENV === "development" ? "http" : "https",
  },
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  plugins: [
    // 海大登入
    genericOAuth({
      config: [
        {
          providerId: "ntou",
          discoveryUrl: `${process.env.NTOU_AUTH_ISSUER}/.well-known/openid-configuration`,
          clientId: process.env.NTOU_AUTH_CLIENT_ID as string,
          clientSecret: process.env.NTOU_AUTH_CLIENT_SECRET as string,
          authentication: "basic",
          scopes: ["openid", "email", "profile"],
          pkce: true,
        },
      ],
    }),
  ],
  user: {
    additionalFields: {
      role: {
        type: "string",
        input: false,
        defaultValue: "user",
      },
    },
  },
  // emailAndPassword: {
  //   enabled: true,
  //   requireEmailVerification: true,
  //   sendResetPassword: async ({ user, url }) => {
  //     await sendEmail({
  //       to: user.email,
  //       subject: `重設你的 ${pkg.title} 密碼`,
  //       html: `
  //       <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px">
  //         <h2 style="color:#18181b">重設密碼</h2>
  //         <p>你好，${user.name}，</p>
  //         <p>我們收到了你的重設密碼請求。點擊下方按鈕重設密碼：</p>
  //         <a href="${url}" style="display:inline-block;margin:16px 0;padding:12px 24px;background:#18181b;color:#fff;border-radius:6px;text-decoration:none;font-weight:600">重設密碼</a>
  //         <p style="color:#71717a;font-size:14px">如果你沒有發出此請求，請忽略此信件。</p>
  //       </div>
  //       `,
  //     });
  //   },
  // },
  // emailVerification: {
  //   sendVerificationEmail: async ({ user, url }) => {
  //     await sendEmail({
  //       to: user.email,
  //       subject: `驗證你的 ${pkg.title} 帳號`,
  //       html: `
  //       <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px">
  //         <h2 style="color:#18181b">歡迎加入 ${pkg.title}！</h2>
  //         <p>你好，${user.name}，</p>
  //         <p>感謝你註冊 ${pkg.title}。請點擊下方按鈕驗證你的電子郵件：</p>
  //         <a href="${url}" style="display:inline-block;margin:16px 0;padding:12px 24px;background:#18181b;color:#fff;border-radius:6px;text-decoration:none;font-weight:600">驗證電子郵件</a>
  //         <p style="color:#71717a;font-size:14px">如果你沒有註冊帳號，可以安全忽略這封信。</p>
  //       </div>
  //       `,
  //     });
  //   },
  // },
});
