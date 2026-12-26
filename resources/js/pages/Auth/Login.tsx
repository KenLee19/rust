import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { Button } from '../../components/ui/Button';
import { Field } from '../../components/ui/Field';
import { AuthLayout } from '../../layouts/AuthLayout';

export default function Login() {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        post('/login', {
            onFinish: () => reset('password'),
        });
    }

    return (
        <AuthLayout title="Welcome back" subtitle="Sign in to manage your bookings and profile.">
            <form onSubmit={submit} className="space-y-5">
                <Field
                    label="Email address"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    required
                    autoFocus
                    value={data.email}
                    onChange={(event) => setData('email', event.target.value)}
                    error={errors.email}
                />

                <Field
                    label="Password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    required
                    value={data.password}
                    onChange={(event) => setData('password', event.target.value)}
                    error={errors.password}
                />

                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">
                    <input
                        type="checkbox"
                        name="remember"
                        checked={data.remember}
                        onChange={(event) => setData('remember', event.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-brand-700 accent-brand-700 focus:ring-brand-600"
                    />
                    Keep me signed in on this device
                </label>

                <Button type="submit" size="lg" className="w-full" disabled={processing}>
                    {processing ? 'Signing in…' : 'Sign in'}
                </Button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
                New to PadelCourt?{' '}
                <Link href="/register" className="font-semibold text-brand-700 transition hover:text-brand-800">
                    Create an account
                </Link>
            </p>
        </AuthLayout>
    );
}
