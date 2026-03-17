"use server";
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

type LoginState = {
  error: string | null;
};

type LoginResponse = {
  token?: string;
  message?: string;
  user?: {
    id: number;
    name: string;
    email: string;
    role: string;
    clinicId: number;
    clinicName: string;
    clinicCode: string;
  };
};

const defaultLoginState: LoginState = {
  error: null,
};

export async function login(
  _previousState: LoginState = defaultLoginState,
  formData: FormData,
): Promise<LoginState> {
  void _previousState;

  const email = formData.get('email')?.toString().trim() ?? '';
  const password = formData.get('password')?.toString() ?? '';

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  try {
    const response = await fetch('https://cmsback.sampaarsh.cloud/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
      cache: 'no-store',
    });

    const responseData = (await response.json()) as LoginResponse;

    if (!response.ok || !responseData.token) {
      return {
        error: responseData.message ?? 'Unable to log in with the provided credentials.',
      };
    }
   

      const token = responseData.token;
    const user = responseData.user;


    console.log('user ', user); 

    console.log('responseData . token ', responseData.token);
    
  
    const cookieStore = await cookies();

    cookieStore.set('token', responseData.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    if (responseData.user) {
      cookieStore.set('user', JSON.stringify(responseData.user), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
      });
    }
  } catch {
    return { error: 'Login service is currently unavailable. Please try again.' };
  }

  redirect('/dashboard');
}



export async function logout() {
  const cookieStore = await cookies();

  cookieStore.delete("session");
  cookieStore.delete("token");
  cookieStore.delete("user");
}

