import './styles.scss';

type User = { email: string };
type State = {
    user: User | null;
    token: string | null;
};

const app = document.getElementById('app') as HTMLElement;
const state: State = {
    user: null,
    token: null
};

const render = () => {
    if (state.user && state.token) {
        renderHome();
    } else {
        renderSignIn();
    }
};

const cloneTemplate = (id: string): DocumentFragment => {
    const tpl = document.getElementById(id) as HTMLTemplateElement | null;
    if (!tpl) throw new Error(`Template ${id} not found`);
    return tpl.content.cloneNode(true) as DocumentFragment;
};

function delay(ms: number) {
    return new Promise<void>(res => setTimeout(res, ms));
}

const realFetch = window.fetch.bind(window);
window.fetch = async (url: RequestInfo | URL, options: RequestInit = {}) => {
    const u = typeof url === 'string' ? url : url.toString();
    if (u.endsWith('/api/login')) {
        return mockLogin(options);
    }
    return realFetch(url, options);
};

async function mockLogin(options: RequestInit): Promise<Response> {
    await delay(700);
    const validEmailValueTest = "alex.quesada0790@gmail.com"
    const validPasswordValueTest = "sTrongPassword2@"
    try {
        const raw = (options && 'body' in options) ? (options.body as string) : '{}';
        const body = raw ? JSON.parse(raw) : {};
        const { email, password } = body as { email?: string; password?: string };

        const isEmailValid = !!email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.toLowerCase() === validEmailValueTest;
        const isPasswordValid = typeof password === 'string' && password.length >= 8 && password === validPasswordValueTest;

        if (isEmailValid && isPasswordValid) {
            const token = 'demo.' + btoa(email!).replace(/=+$/, '') + '.token';
            return new Response(JSON.stringify({ token, user: { email } }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        return new Response(JSON.stringify({ message: 'Invalid credentials' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch {
        return new Response(JSON.stringify({ message: 'Bad request' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

const renderSignIn = () => {
    app.innerHTML = '';
    app.appendChild(cloneTemplate('signin-template'));

    const form = document.getElementById('signin-form') as HTMLFormElement;
    const emailInput = document.getElementById('email') as HTMLInputElement;
    const passwordInput = document.getElementById('password') as HTMLInputElement;
    const submitBtn = document.getElementById('submit-btn') as HTMLButtonElement;
    const emailError = document.getElementById('email-error') as HTMLDivElement;
    const passwordError = document.getElementById('password-error') as HTMLDivElement;
    const formStatus = document.getElementById('form-status') as HTMLDivElement;
    const togglePasswordBtn = document.getElementById('toggle-password') as HTMLButtonElement;

    togglePasswordBtn.addEventListener('click', () => {
        const isHidden = passwordInput.type === 'password';
        passwordInput.type = isHidden ? 'text' : 'password';
        togglePasswordBtn.textContent = isHidden ? 'Hide' : 'Show';
        togglePasswordBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
    });

    function validateEmail(): boolean {
        const value = emailInput.value.trim();
        const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        emailError.textContent = ok ? '' : 'Enter a valid email address.';
        return ok;
    }

    function validatePassword(): boolean {
        const value = passwordInput.value;
        const ok = value.length >= 8;
        passwordError.textContent = ok ? '' : 'Password must be at least 8 characters.';
        return ok;
    }

    emailInput.addEventListener('input', validateEmail);
    passwordInput.addEventListener('input', validatePassword);

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const validEmail = validateEmail()
        const validPassword = validatePassword()
        if (!(validEmail && validPassword)) {
            formStatus.textContent = 'Please fix the errors above.';
            return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Signing in...';

        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: emailInput.value.trim(),
                    password: passwordInput.value
                })
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                console.log(err)
                throw new Error((err as { message?: string }).message || 'Sign-in failed');
            }

            const data = await res.json() as { token: string; user: User };
            state.user = data.user;
            state.token = data.token;
            render();
        } catch (err) {
            console.log(err.message || "Something went wrong!!")
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Sign in';
        }
    });
}


function renderHome() {
    app.innerHTML = '';
    app.appendChild(cloneTemplate('home-template'));
    const text = document.getElementById('welcome-text') as HTMLParagraphElement;
    text.textContent = `Welcome, ${state.user?.email}. Your session is active.`;

    const btn = document.getElementById('signout-btn') as HTMLButtonElement;
    btn.addEventListener('click', () => {
        state.user = null;
        state.token = null;
        render();
    });
}

render();