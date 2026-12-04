export interface Env {
  DATABASE_URL: string;
  FIREBASE_PROJECT_ID: string;
  ALLOWED_ORIGINS?: string;
  MAIL_MX_HOST: string;
  MAIL_SPF_INCLUDE: string;
  MAIL_DKIM_SELECTOR: string;
  MAIL_DKIM_TARGET: string;
  MAIL_SMTP_HOST: string;
}

export interface AuthUser {
  uid: string;
  email?: string;
}

export interface AppVariables {
  auth: AuthUser;
}
