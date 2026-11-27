import { Form, Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowRight,
    ArrowUpRight,
    BarChart3,
    Bot,
    Check,
    ChevronDown,
    CircleHelp,
    Clock3,
    Headset,
    Layers3,
    Menu,
    MessageCircle,
    PackageCheck,
    Send,
    ShieldCheck,
    ShoppingBag,
    Sparkles,
    Store,
    Users,
    X,
    Zap,
} from 'lucide-react';
import { useState } from 'react';
import { dashboard, login, register } from '@/routes';
import { store as contactStore } from '@/routes/contact';

type Props = {
    contactEmail: string | null;
};

type PreviewMode = 'inbox' | 'orders';

const navigation = [
    { label: 'How it works', href: '#how-it-works' },
    { label: 'Features', href: '#features' },
    { label: 'Stories', href: '#stories' },
    { label: 'Plans', href: '#plans' },
];

const plans = [
    {
        name: 'Starter',
        price: '€0',
        description: 'A clear starting point for a growing shop.',
        features: [
            '1 team member',
            'Product and order workspace',
            '25 AI-assisted replies / month',
            'Email support',
        ],
        action: 'Start free',
        highlighted: false,
    },
    {
        name: 'Growth',
        price: '€29',
        description: 'More room to help customers and keep orders moving.',
        features: [
            '3 team members',
            'Unlimited conversations',
            'AI sales assistant',
            'Customer and order insights',
        ],
        action: 'Try Growth',
        highlighted: true,
    },
    {
        name: 'Scale',
        price: '€79',
        description: 'A shared workspace for a busy, growing team.',
        features: [
            '10 team members',
            'Everything in Growth',
            'Priority support',
            'Advanced reporting',
        ],
        action: 'Talk to us',
        highlighted: false,
    },
];

const featureCards = [
    {
        icon: Bot,
        title: 'A helpful AI, grounded in your shop',
        description:
            'Give customers quick, informed answers using the products and order details your team already manages.',
        color: 'bg-orange-100 text-orange-700',
    },
    {
        icon: MessageCircle,
        title: 'Every conversation in one place',
        description:
            'Keep customer context close. Move from a question to the right customer, order, or next step without tab-hopping.',
        color: 'bg-blue-100 text-blue-700',
    },
    {
        icon: PackageCheck,
        title: 'Know what needs attention',
        description:
            'See recent orders and low-stock products together, so small issues do not become missed sales.',
        color: 'bg-emerald-100 text-emerald-700',
    },
];

const stories = [
    {
        category: 'Fictional example · Homewares',
        title: 'More time for the details that make a store special.',
        description:
            'A two-person ceramics shop uses one workspace to check stock, find recent orders, and draft thoughtful replies during a busy launch.',
        metric: 'A calmer launch week',
        icon: Store,
    },
    {
        category: 'Fictional example · Apparel',
        title: 'Less order hunting. More helpful answers.',
        description:
            'An independent clothing label keeps customer questions and order context together while its small team handles seasonal demand.',
        metric: 'One shared customer view',
        icon: ShoppingBag,
    },
    {
        category: 'Fictional example · Specialty food',
        title: 'Small teams can still feel personal.',
        description:
            'A neighborhood pantry uses AI-assisted drafts to answer common product questions, with a person in control of every conversation.',
        metric: 'People stay in the loop',
        icon: Users,
    },
];

function Brand({ light = false }: { light?: boolean }) {
    return (
        <a
            href="#top"
            className="group inline-flex items-center gap-2.5 rounded-lg"
            aria-label="Morrow home"
        >
            <span className="relative flex size-9 items-center justify-center overflow-hidden rounded-xl bg-primary text-primary-foreground shadow-sm">
                <span className="absolute -top-2 -right-1 size-6 rounded-full bg-white/20 blur-sm" />
                <Sparkles className="relative size-[18px]" />
            </span>
            <span
                className={`text-[17px] font-semibold tracking-tight ${
                    light ? 'text-white' : 'text-slate-950'
                }`}
            >
                morrow<span className="text-primary">.</span>
            </span>
        </a>
    );
}

function ProductPreview({
    mode,
    setMode,
}: {
    mode: PreviewMode;
    setMode: (mode: PreviewMode) => void;
}) {
    return (
        <div className="relative mx-auto w-full max-w-[550px]">
            <div className="absolute -inset-6 rounded-[2.5rem] bg-orange-400/20 blur-3xl" />
            <div className="relative overflow-hidden rounded-[1.65rem] border border-white/15 bg-[#fbfaf7] text-slate-900 shadow-[0_35px_90px_rgba(0,0,0,0.35)]">
                <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4">
                    <div className="flex items-center gap-2.5">
                        <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-white">
                            <Sparkles className="size-4" />
                        </span>
                        <div>
                            <p className="text-xs font-semibold">
                                Morrow workspace
                            </p>
                            <p className="text-[10px] text-slate-500">
                                Example data · Preview
                            </p>
                        </div>
                    </div>
                    <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-medium text-emerald-700">
                        <span className="size-1.5 rounded-full bg-emerald-500" />
                        All systems ready
                    </span>
                </div>

                <div className="flex items-center gap-1 border-b border-slate-200/80 px-5 py-3">
                    <button
                        type="button"
                        aria-pressed={mode === 'inbox'}
                        onClick={() => setMode('inbox')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                            mode === 'inbox'
                                ? 'bg-slate-900 text-white'
                                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                    >
                        Inbox
                    </button>
                    <button
                        type="button"
                        aria-pressed={mode === 'orders'}
                        onClick={() => setMode('orders')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                            mode === 'orders'
                                ? 'bg-slate-900 text-white'
                                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                    >
                        Orders
                    </button>
                    <span className="ml-auto text-[10px] text-slate-400">
                        Sample workspace
                    </span>
                </div>

                {mode === 'inbox' ? (
                    <div className="grid min-h-[310px] grid-cols-[150px_minmax(0,1fr)]">
                        <aside className="border-r border-slate-200/80 bg-white/70 p-3">
                            <p className="px-2 pt-1 pb-2 text-[9px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
                                Conversations
                            </p>
                            <div className="space-y-1">
                                {[
                                    [
                                        'AM',
                                        'Amelia Hart',
                                        'Vase in stock?',
                                        true,
                                    ],
                                    [
                                        'NB',
                                        'Noah Bennett',
                                        'Order update',
                                        false,
                                    ],
                                    [
                                        'SC',
                                        'Sofia Chen',
                                        'Gift wrapping',
                                        false,
                                    ],
                                ].map(([initials, name, topic, active]) => (
                                    <div
                                        key={name as string}
                                        className={`rounded-xl p-2 ${
                                            active
                                                ? 'bg-orange-50 ring-1 ring-orange-100'
                                                : ''
                                        }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[8px] font-semibold text-slate-600">
                                                {initials}
                                            </span>
                                            <p className="truncate text-[9px] font-semibold">
                                                {name}
                                            </p>
                                        </div>
                                        <p className="mt-1 truncate pl-8 text-[9px] text-slate-500">
                                            {topic}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </aside>
                        <div className="flex min-w-0 flex-col p-4">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <div>
                                    <p className="text-[11px] font-semibold">
                                        Amelia Hart
                                    </p>
                                    <p className="mt-0.5 text-[9px] text-slate-500">
                                        Customer since March
                                    </p>
                                </div>
                                <span className="rounded-full bg-amber-50 px-2 py-1 text-[9px] font-medium text-amber-700">
                                    Open
                                </span>
                            </div>

                            <div className="flex flex-1 flex-col justify-center gap-3 py-4">
                                <div className="max-w-[88%] self-start rounded-2xl rounded-bl-md bg-slate-100 px-3 py-2.5 text-[10px] leading-relaxed text-slate-700">
                                    Hi! Do you have the sculpted vase in stock?
                                </div>
                                <div className="max-w-[90%] self-end rounded-2xl rounded-br-md bg-orange-100/80 px-3 py-2.5 text-[10px] leading-relaxed text-slate-800">
                                    <div className="mb-1.5 flex items-center gap-1 text-[9px] font-semibold text-orange-800">
                                        <Sparkles className="size-3" />
                                        Suggested reply
                                    </div>
                                    We have 3 left in the sand glaze. Want me to
                                    hold one for you?
                                </div>
                            </div>

                            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
                                <span className="flex-1 text-[9px] text-slate-400">
                                    Write a reply…
                                </span>
                                <span className="flex size-6 items-center justify-center rounded-lg bg-slate-900 text-white">
                                    <ArrowRight className="size-3" />
                                </span>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="min-h-[310px] p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold">
                                    Orders overview
                                </p>
                                <p className="mt-1 text-[10px] text-slate-500">
                                    A quick look at the sample store
                                </p>
                            </div>
                            <span className="rounded-full bg-orange-50 px-2.5 py-1 text-[9px] font-medium text-orange-700">
                                This month
                            </span>
                        </div>
                        <div className="mt-4 grid grid-cols-2 gap-3">
                            <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                                <p className="text-[9px] text-slate-500">
                                    Orders
                                </p>
                                <p className="mt-1 text-xl font-semibold">
                                    128
                                </p>
                                <p className="mt-1 text-[9px] text-emerald-700">
                                    +12% from last month
                                </p>
                            </div>
                            <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                                <p className="text-[9px] text-slate-500">
                                    Order value
                                </p>
                                <p className="mt-1 text-xl font-semibold">
                                    €8,420
                                </p>
                                <p className="mt-1 text-[9px] text-slate-500">
                                    Across all orders
                                </p>
                            </div>
                        </div>
                        <div className="mt-4 flex h-[105px] items-end justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-4 pt-4 pb-3">
                            {[
                                35, 54, 43, 76, 58, 88, 67, 100, 74, 91, 62, 82,
                            ].map((height, index) => (
                                <div
                                    key={index}
                                    className={`w-full rounded-t-sm ${
                                        index === 7
                                            ? 'bg-primary'
                                            : 'bg-orange-100'
                                    }`}
                                    style={{ height: `${height}%` }}
                                />
                            ))}
                        </div>
                        <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-[10px] text-emerald-800">
                            <PackageCheck className="size-3.5 shrink-0" />4
                            products need a stock check
                            <ArrowUpRight className="ml-auto size-3.5" />
                        </div>
                    </div>
                )}
            </div>
            <div className="absolute -bottom-5 -left-7 hidden items-center gap-2 rounded-2xl border border-white/60 bg-white px-4 py-3 text-slate-900 shadow-xl sm:flex">
                <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                    <Zap className="size-4" />
                </span>
                <span>
                    <span className="block text-[10px] font-semibold">
                        Less busywork
                    </span>
                    <span className="block text-[9px] text-slate-500">
                        More human moments
                    </span>
                </span>
            </div>
        </div>
    );
}

export default function Welcome({ contactEmail }: Props) {
    const { auth } = usePage().props;
    const [activePreview, setActivePreview] = useState<PreviewMode>('inbox');
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const primaryHref = auth.user ? dashboard() : register();
    const contactIsConfigured = Boolean(contactEmail);

    return (
        <>
            <Head title="AI sales assistant for independent stores">
                <meta
                    name="description"
                    content="Bring customer conversations, products, and orders into one clear workspace with an AI sales assistant built for small teams."
                />
            </Head>

            <div
                id="top"
                className="min-h-screen bg-background text-foreground"
            >
                <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-background/90 backdrop-blur-xl">
                    <nav
                        className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 md:px-8"
                        aria-label="Main navigation"
                    >
                        <Brand />

                        <div className="hidden items-center gap-8 lg:flex">
                            {navigation.map((item) => (
                                <a
                                    key={item.label}
                                    href={item.href}
                                    className="text-[13px] font-medium text-slate-600 hover:text-slate-950"
                                >
                                    {item.label}
                                </a>
                            ))}
                        </div>

                        <div className="hidden items-center gap-3 lg:flex">
                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    className="rounded-xl bg-slate-950 px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-slate-800"
                                >
                                    Open workspace
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={login()}
                                        className="rounded-xl px-3 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-100"
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        href={register()}
                                        className="rounded-xl bg-slate-950 px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm hover:-translate-y-0.5 hover:bg-slate-800"
                                    >
                                        Get started
                                    </Link>
                                </>
                            )}
                        </div>

                        <button
                            type="button"
                            className="flex size-10 items-center justify-center rounded-xl border border-slate-200 text-slate-800 hover:bg-slate-100 lg:hidden"
                            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
                            aria-expanded={isMenuOpen}
                            aria-controls="mobile-navigation"
                            onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
                        >
                            {isMenuOpen ? (
                                <X className="size-5" />
                            ) : (
                                <Menu className="size-5" />
                            )}
                        </button>
                    </nav>

                    {isMenuOpen && (
                        <div
                            id="mobile-navigation"
                            className="border-t border-slate-200 bg-background px-5 py-4 lg:hidden"
                        >
                            <div className="mx-auto flex max-w-7xl flex-col gap-1">
                                {navigation.map((item) => (
                                    <a
                                        key={item.label}
                                        href={item.href}
                                        onClick={() => setIsMenuOpen(false)}
                                        className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                                    >
                                        {item.label}
                                    </a>
                                ))}
                                <div className="mt-2 flex gap-2 border-t border-slate-200 pt-3">
                                    {auth.user ? (
                                        <Link
                                            href={dashboard()}
                                            className="w-full rounded-xl bg-slate-950 px-4 py-2.5 text-center text-sm font-semibold text-white"
                                        >
                                            Open workspace
                                        </Link>
                                    ) : (
                                        <>
                                            <Link
                                                href={login()}
                                                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold"
                                            >
                                                Log in
                                            </Link>
                                            <Link
                                                href={register()}
                                                className="flex-1 rounded-xl bg-slate-950 px-4 py-2.5 text-center text-sm font-semibold text-white"
                                            >
                                                Get started
                                            </Link>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </header>

                <main>
                    <section className="relative isolate overflow-hidden bg-[#101c22] text-white">
                        <div className="pointer-events-none absolute inset-0 -z-10">
                            <div className="absolute top-0 -right-20 size-[32rem] rounded-full bg-orange-500/15 blur-[120px]" />
                            <div className="absolute bottom-[-18rem] -left-48 size-[38rem] rounded-full bg-emerald-500/10 blur-[130px]" />
                            <div className="absolute inset-0 [background-image:linear-gradient(rgba(255,255,255,.16)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.16)_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom,black,transparent_78%)] [background-size:54px_54px] opacity-[0.08]" />
                        </div>

                        <div className="mx-auto grid max-w-7xl gap-14 px-5 pt-16 pb-24 sm:px-8 md:pt-24 md:pb-28 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-10 lg:py-28">
                            <div className="max-w-xl">
                                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-white/80">
                                    <Sparkles className="size-3.5 text-orange-300" />
                                    A smarter way to run a small shop
                                </div>
                                <h1 className="text-[2.8rem] leading-[1.05] font-semibold tracking-[-0.055em] sm:text-6xl lg:text-[4.25rem]">
                                    Turn every hello into a{' '}
                                    <span className="text-orange-300">
                                        better next step.
                                    </span>
                                </h1>
                                <p className="mt-6 max-w-lg text-base leading-7 text-slate-300 sm:text-lg">
                                    Meet the AI sales sidekick that brings
                                    customer conversations, products, and orders
                                    together — so your team can spend less time
                                    searching and more time helping.
                                </p>

                                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                    <Link
                                        href={primaryHref}
                                        className="group inline-flex items-center justify-center gap-2 rounded-xl bg-orange-400 px-5 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_12px_35px_rgba(251,146,60,.2)] hover:-translate-y-0.5 hover:bg-orange-300"
                                    >
                                        {auth.user
                                            ? 'Open your workspace'
                                            : 'Start for free'}
                                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                                    </Link>
                                    <a
                                        href="#how-it-works"
                                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/10"
                                    >
                                        See how it works
                                        <ArrowDown className="size-4" />
                                    </a>
                                </div>

                                <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-300">
                                    {[
                                        'Your team stays in control',
                                        'Set up in minutes',
                                    ].map((item) => (
                                        <span
                                            key={item}
                                            className="inline-flex items-center gap-1.5"
                                        >
                                            <Check className="size-3.5 text-emerald-300" />
                                            {item}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <ProductPreview
                                mode={activePreview}
                                setMode={setActivePreview}
                            />
                        </div>
                        <div className="absolute bottom-0 left-1/2 hidden h-10 w-px bg-gradient-to-b from-white/25 to-transparent lg:block" />
                    </section>

                    <section
                        id="how-it-works"
                        className="scroll-mt-24 border-b border-slate-200/70 bg-white"
                    >
                        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
                            <div className="mx-auto max-w-2xl text-center">
                                <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                                    From question to resolution
                                </p>
                                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                                    A little more flow in every workday.
                                </h2>
                                <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base">
                                    Morrow gives your team a clear view of the
                                    conversation and the context behind it.
                                </p>
                            </div>

                            <div className="mt-12 grid gap-4 md:grid-cols-3">
                                {[
                                    {
                                        step: '01',
                                        title: 'Bring the context together',
                                        text: 'Keep your product catalog, customer details, orders, and conversations in one workspace.',
                                        icon: Layers3,
                                    },
                                    {
                                        step: '02',
                                        title: 'Let AI do the busywork',
                                        text: 'Ask a question or get a suggested reply based on the information your team already has.',
                                        icon: Sparkles,
                                    },
                                    {
                                        step: '03',
                                        title: 'Choose the next move',
                                        text: 'Review the answer, make it yours, and keep the customer experience human.',
                                        icon: ArrowUpRight,
                                    },
                                ].map((item) => {
                                    const Icon = item.icon;

                                    return (
                                        <article
                                            key={item.step}
                                            className="relative overflow-hidden rounded-2xl border border-slate-200 bg-[#fcfbf8] p-6 transition-transform hover:-translate-y-1"
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-semibold tracking-[0.16em] text-slate-400">
                                                    {item.step}
                                                </span>
                                                <span className="flex size-10 items-center justify-center rounded-xl bg-orange-100 text-orange-800">
                                                    <Icon className="size-5" />
                                                </span>
                                            </div>
                                            <h3 className="mt-8 text-lg font-semibold tracking-tight text-slate-950">
                                                {item.title}
                                            </h3>
                                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                                {item.text}
                                            </p>
                                        </article>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    <section
                        id="features"
                        className="scroll-mt-24 bg-background"
                    >
                        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.75fr_1.25fr] lg:items-center lg:gap-20 lg:py-28">
                            <div>
                                <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                                    Built around your customers
                                </p>
                                <h2 className="mt-3 text-3xl leading-tight font-semibold tracking-tight text-slate-950 sm:text-4xl">
                                    The moving parts of your shop, working
                                    together.
                                </h2>
                                <p className="mt-5 text-sm leading-7 text-slate-600 sm:text-base">
                                    No more piecing together a customer’s story
                                    across a dozen tabs. Morrow keeps the useful
                                    details close and helps your team act on
                                    them.
                                </p>
                                <a
                                    href="#plans"
                                    className="group mt-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-950 hover:text-primary"
                                >
                                    Find your plan
                                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                                </a>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                {featureCards.map((feature) => {
                                    const Icon = feature.icon;

                                    return (
                                        <article
                                            key={feature.title}
                                            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,.03)] transition-all hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(15,23,42,.08)] sm:p-6"
                                        >
                                            <span
                                                className={`flex size-11 items-center justify-center rounded-xl ${feature.color}`}
                                            >
                                                <Icon className="size-5" />
                                            </span>
                                            <h3 className="mt-5 text-base leading-snug font-semibold text-slate-950">
                                                {feature.title}
                                            </h3>
                                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                                {feature.description}
                                            </p>
                                        </article>
                                    );
                                })}
                                <div className="flex items-center gap-4 rounded-2xl bg-[#13252a] p-5 text-white sm:col-span-2 sm:px-6">
                                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-orange-300">
                                        <ShieldCheck className="size-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold">
                                            Helpful by design. Human by default.
                                        </p>
                                        <p className="mt-1 text-xs leading-5 text-slate-300">
                                            Your team reviews every AI
                                            suggestion before it reaches a
                                            customer.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section
                        id="stories"
                        className="scroll-mt-24 border-y border-slate-200/70 bg-white"
                    >
                        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                                <div className="max-w-2xl">
                                    <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                                        Made for the everyday wins
                                    </p>
                                    <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                                        Better customer moments start behind the
                                        scenes.
                                    </h2>
                                </div>
                                <p className="max-w-sm text-xs leading-5 text-slate-500">
                                    These are fictional examples to show how a
                                    small team might use Morrow — not real
                                    customers or measured results.
                                </p>
                            </div>

                            <div className="mt-10 grid gap-4 lg:grid-cols-3">
                                {stories.map((story) => {
                                    const Icon = story.icon;

                                    return (
                                        <article
                                            key={story.category}
                                            className="flex min-h-[280px] flex-col rounded-2xl border border-slate-200 bg-background p-6"
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="rounded-full bg-orange-100 px-3 py-1 text-[10px] font-semibold text-orange-900">
                                                    {story.category}
                                                </span>
                                                <Icon className="size-5 text-slate-400" />
                                            </div>
                                            <h3 className="mt-7 text-lg leading-snug font-semibold tracking-tight text-slate-950">
                                                {story.title}
                                            </h3>
                                            <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">
                                                {story.description}
                                            </p>
                                            <div className="mt-6 flex items-center gap-2 border-t border-slate-200 pt-4 text-xs font-semibold text-slate-800">
                                                <Check className="size-4 text-emerald-700" />
                                                {story.metric}
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    <section id="plans" className="scroll-mt-24 bg-background">
                        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
                            <div className="mx-auto max-w-2xl text-center">
                                <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                                    Simple by design
                                </p>
                                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                                    Room to grow, without the guesswork.
                                </h2>
                                <p className="mt-4 text-sm leading-6 text-slate-600">
                                    Choose a starting point for your team. These
                                    sample plans are a preview — subscription
                                    billing is not enabled yet.
                                </p>
                                <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] font-medium text-amber-900">
                                    <CircleHelp className="size-3.5" />
                                    Illustrative pricing only
                                </span>
                            </div>

                            <div className="mx-auto mt-10 grid max-w-5xl gap-4 lg:grid-cols-3">
                                {plans.map((plan) => (
                                    <article
                                        key={plan.name}
                                        className={`relative flex flex-col rounded-2xl border p-6 ${
                                            plan.highlighted
                                                ? 'border-slate-900 bg-[#14242a] text-white shadow-[0_24px_70px_rgba(15,23,42,.18)] lg:-my-3 lg:p-7'
                                                : 'border-slate-200 bg-white text-slate-950'
                                        }`}
                                    >
                                        {plan.highlighted && (
                                            <span className="absolute top-5 right-5 rounded-full bg-orange-300 px-2.5 py-1 text-[9px] font-bold tracking-wide text-slate-950 uppercase">
                                                Popular
                                            </span>
                                        )}
                                        <h3 className="text-base font-semibold">
                                            {plan.name}
                                        </h3>
                                        <p
                                            className={`mt-2 min-h-10 text-xs leading-5 ${plan.highlighted ? 'text-slate-300' : 'text-slate-600'}`}
                                        >
                                            {plan.description}
                                        </p>
                                        <p className="mt-6 flex items-baseline gap-1">
                                            <span className="text-4xl font-semibold tracking-tight">
                                                {plan.price}
                                            </span>
                                            <span
                                                className={`text-xs ${plan.highlighted ? 'text-slate-300' : 'text-slate-500'}`}
                                            >
                                                / month
                                            </span>
                                        </p>
                                        {plan.name === 'Scale' ? (
                                            <a
                                                href="#contact"
                                                className={`mt-6 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${
                                                    plan.highlighted
                                                        ? 'bg-orange-300 text-slate-950 hover:bg-orange-200'
                                                        : 'border border-slate-300 text-slate-900 hover:border-slate-900 hover:bg-slate-50'
                                                }`}
                                            >
                                                {plan.action}
                                                <ArrowRight className="size-4" />
                                            </a>
                                        ) : (
                                            <Link
                                                href={primaryHref}
                                                className={`mt-6 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${
                                                    plan.highlighted
                                                        ? 'bg-orange-300 text-slate-950 hover:bg-orange-200'
                                                        : 'border border-slate-300 text-slate-900 hover:border-slate-900 hover:bg-slate-50'
                                                }`}
                                            >
                                                {plan.action}
                                                <ArrowRight className="size-4" />
                                            </Link>
                                        )}
                                        <div
                                            className={`my-6 border-t ${plan.highlighted ? 'border-white/15' : 'border-slate-200'}`}
                                        />
                                        <p
                                            className={`mb-3 text-[10px] font-semibold tracking-[0.14em] uppercase ${plan.highlighted ? 'text-slate-300' : 'text-slate-500'}`}
                                        >
                                            What’s included
                                        </p>
                                        <ul className="space-y-3">
                                            {plan.features.map((feature) => (
                                                <li
                                                    key={feature}
                                                    className={`flex items-start gap-2.5 text-xs ${plan.highlighted ? 'text-slate-200' : 'text-slate-700'}`}
                                                >
                                                    <Check
                                                        className={`mt-0.5 size-3.5 shrink-0 ${plan.highlighted ? 'text-orange-300' : 'text-emerald-700'}`}
                                                    />
                                                    {feature}
                                                </li>
                                            ))}
                                        </ul>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    <section className="border-y border-slate-200/70 bg-white">
                        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-16 sm:px-8 md:grid-cols-[0.7fr_1.3fr] md:items-center">
                            <div>
                                <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                                    A better kind of busy
                                </p>
                                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                                    Your next great customer experience is
                                    already in motion.
                                </h2>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-3">
                                {[
                                    {
                                        icon: Clock3,
                                        title: 'Less searching',
                                        text: 'Find the right order and details sooner.',
                                    },
                                    {
                                        icon: Headset,
                                        title: 'More thoughtful help',
                                        text: 'Keep context close to every reply.',
                                    },
                                    {
                                        icon: BarChart3,
                                        title: 'A clearer view',
                                        text: 'See what is moving across your shop.',
                                    },
                                ].map((item) => {
                                    const Icon = item.icon;

                                    return (
                                        <div
                                            key={item.title}
                                            className="rounded-xl bg-background p-4"
                                        >
                                            <Icon className="size-4 text-primary" />
                                            <p className="mt-3 text-xs font-semibold text-slate-900">
                                                {item.title}
                                            </p>
                                            <p className="mt-1 text-[11px] leading-5 text-slate-600">
                                                {item.text}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    <section
                        id="contact"
                        className="scroll-mt-24 bg-[#101c22] text-white"
                    >
                        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24 lg:py-24">
                            <div>
                                <p className="text-xs font-semibold tracking-[0.2em] text-orange-300 uppercase">
                                    Let’s talk
                                </p>
                                <h2 className="mt-3 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
                                    Tell us what a smoother day looks like.
                                </h2>
                                <p className="mt-5 max-w-md text-sm leading-7 text-slate-300">
                                    Ask about the product, request a
                                    walkthrough, or tell us what your team
                                    needs. We’ll take it from here.
                                </p>
                                {contactEmail && (
                                    <a
                                        href={`mailto:${contactEmail}`}
                                        className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-white hover:text-orange-200"
                                    >
                                        {contactEmail}
                                        <ArrowUpRight className="size-4" />
                                    </a>
                                )}
                                <div className="mt-12 hidden items-center gap-3 border-t border-white/15 pt-5 text-xs text-slate-400 sm:flex">
                                    <span className="flex size-8 items-center justify-center rounded-full bg-white/10 text-orange-200">
                                        <ShieldCheck className="size-4" />
                                    </span>
                                    Your details stay private and are only used
                                    to reply.
                                </div>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 sm:p-7">
                                {!contactIsConfigured && (
                                    <div
                                        role="alert"
                                        className="mb-5 rounded-xl border border-amber-300/20 bg-amber-300/10 px-4 py-3 text-sm text-amber-100"
                                    >
                                        Contact is not configured yet. Set the
                                        CONTACT_FORM_TO environment variable to
                                        enable this form.
                                    </div>
                                )}
                                <Form
                                    {...contactStore.form()}
                                    resetOnSuccess
                                    disableWhileProcessing
                                    className="grid gap-4 sm:grid-cols-2"
                                >
                                    {({ errors, processing }) => (
                                        <>
                                            <div className="grid gap-2">
                                                <label
                                                    htmlFor="contact-name"
                                                    className="text-xs font-medium text-slate-200"
                                                >
                                                    Your name
                                                </label>
                                                <input
                                                    id="contact-name"
                                                    name="name"
                                                    type="text"
                                                    autoComplete="name"
                                                    required
                                                    maxLength={120}
                                                    placeholder="Alex Morgan"
                                                    disabled={
                                                        !contactIsConfigured
                                                    }
                                                    className="h-11 rounded-xl border border-white/15 bg-white/[0.07] px-3.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-orange-300/70 focus:ring-2 focus:ring-orange-300/15 disabled:opacity-50"
                                                />
                                                {errors.name && (
                                                    <p
                                                        role="alert"
                                                        className="text-xs text-red-300"
                                                    >
                                                        {errors.name}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="grid gap-2">
                                                <label
                                                    htmlFor="contact-email"
                                                    className="text-xs font-medium text-slate-200"
                                                >
                                                    Email address
                                                </label>
                                                <input
                                                    id="contact-email"
                                                    name="email"
                                                    type="email"
                                                    autoComplete="email"
                                                    required
                                                    maxLength={255}
                                                    placeholder="you@yourshop.com"
                                                    disabled={
                                                        !contactIsConfigured
                                                    }
                                                    className="h-11 rounded-xl border border-white/15 bg-white/[0.07] px-3.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-orange-300/70 focus:ring-2 focus:ring-orange-300/15 disabled:opacity-50"
                                                />
                                                {errors.email && (
                                                    <p
                                                        role="alert"
                                                        className="text-xs text-red-300"
                                                    >
                                                        {errors.email}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="grid gap-2">
                                                <label
                                                    htmlFor="contact-business"
                                                    className="text-xs font-medium text-slate-200"
                                                >
                                                    Business name
                                                    <span className="ml-1 text-slate-400">
                                                        (optional)
                                                    </span>
                                                </label>
                                                <input
                                                    id="contact-business"
                                                    name="business"
                                                    type="text"
                                                    autoComplete="organization"
                                                    maxLength={160}
                                                    placeholder="Your store"
                                                    disabled={
                                                        !contactIsConfigured
                                                    }
                                                    className="h-11 rounded-xl border border-white/15 bg-white/[0.07] px-3.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-orange-300/70 focus:ring-2 focus:ring-orange-300/15 disabled:opacity-50"
                                                />
                                                {errors.business && (
                                                    <p
                                                        role="alert"
                                                        className="text-xs text-red-300"
                                                    >
                                                        {errors.business}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="grid gap-2">
                                                <label
                                                    htmlFor="contact-interest"
                                                    className="text-xs font-medium text-slate-200"
                                                >
                                                    What can we help with?
                                                </label>
                                                <select
                                                    id="contact-interest"
                                                    name="interest"
                                                    defaultValue="demo"
                                                    required
                                                    disabled={
                                                        !contactIsConfigured
                                                    }
                                                    className="h-11 rounded-xl border border-white/15 bg-[#18282e] px-3.5 text-sm text-white outline-none focus:border-orange-300/70 focus:ring-2 focus:ring-orange-300/15 disabled:opacity-50"
                                                >
                                                    <option value="demo">
                                                        Book a product
                                                        walkthrough
                                                    </option>
                                                    <option value="pricing">
                                                        Plans and pricing
                                                    </option>
                                                    <option value="partnership">
                                                        Partnership
                                                    </option>
                                                    <option value="other">
                                                        Something else
                                                    </option>
                                                </select>
                                                {errors.interest && (
                                                    <p
                                                        role="alert"
                                                        className="text-xs text-red-300"
                                                    >
                                                        {errors.interest}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="grid gap-2 sm:col-span-2">
                                                <label
                                                    htmlFor="contact-message"
                                                    className="text-xs font-medium text-slate-200"
                                                >
                                                    Your message
                                                </label>
                                                <textarea
                                                    id="contact-message"
                                                    name="message"
                                                    required
                                                    maxLength={5000}
                                                    rows={4}
                                                    placeholder="A little about what you are looking for…"
                                                    disabled={
                                                        !contactIsConfigured
                                                    }
                                                    className="resize-y rounded-xl border border-white/15 bg-white/[0.07] px-3.5 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-orange-300/70 focus:ring-2 focus:ring-orange-300/15 disabled:opacity-50"
                                                />
                                                {errors.message && (
                                                    <p
                                                        role="alert"
                                                        className="text-xs text-red-300"
                                                    >
                                                        {errors.message}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex flex-col gap-3 pt-1 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                                                <p className="text-[10px] leading-4 text-slate-400">
                                                    No spam. Just a thoughtful
                                                    reply from our team.
                                                </p>
                                                <button
                                                    type="submit"
                                                    disabled={
                                                        processing ||
                                                        !contactIsConfigured
                                                    }
                                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-300 px-5 py-3 text-sm font-semibold text-slate-950 hover:-translate-y-0.5 hover:bg-orange-200 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    {processing
                                                        ? 'Sending…'
                                                        : 'Send message'}
                                                    <Send className="size-4" />
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </Form>
                            </div>
                        </div>
                    </section>

                    <section className="bg-white">
                        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-16 sm:px-8 md:grid-cols-[0.8fr_1.2fr] md:items-start">
                            <div>
                                <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                                    A few quick answers
                                </p>
                                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                                    Good to know.
                                </h2>
                            </div>
                            <div className="divide-y divide-slate-200">
                                {[
                                    {
                                        question:
                                            'Does the AI reply to customers automatically?',
                                        answer: 'Not in this preview. Morrow helps your team find context and draft a reply, while a person reviews and sends it.',
                                    },
                                    {
                                        question:
                                            'Are the stories and prices real?',
                                        answer: 'No. The stories are fictional examples, and the plan names and prices are illustrative while the product is being previewed.',
                                    },
                                    {
                                        question: 'Can I try the product?',
                                        answer: 'Create an account to explore the workspace. Subscription billing is not enabled, so the example plans do not start a paid subscription.',
                                    },
                                ].map((item) => (
                                    <details
                                        key={item.question}
                                        className="group py-4"
                                    >
                                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-900 marker:content-none">
                                            {item.question}
                                            <ChevronDown className="size-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
                                        </summary>
                                        <p className="mt-3 max-w-2xl pr-8 text-sm leading-6 text-slate-600">
                                            {item.answer}
                                        </p>
                                    </details>
                                ))}
                            </div>
                        </div>
                    </section>
                </main>

                <footer className="bg-[#0b151a] text-slate-300">
                    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
                        <div className="flex flex-col gap-8 border-b border-white/10 pb-8 md:flex-row md:items-center md:justify-between">
                            <div>
                                <Brand light />
                                <p className="mt-3 max-w-sm text-xs leading-5 text-slate-400">
                                    A little more clarity for the people behind
                                    every order.
                                </p>
                            </div>
                            <nav
                                aria-label="Footer navigation"
                                className="flex flex-wrap gap-x-6 gap-y-3 text-xs"
                            >
                                {navigation.map((item) => (
                                    <a
                                        key={item.label}
                                        href={item.href}
                                        className="hover:text-white"
                                    >
                                        {item.label}
                                    </a>
                                ))}
                                <a href="#contact" className="hover:text-white">
                                    Contact
                                </a>
                                {!auth.user && (
                                    <Link
                                        href={login()}
                                        className="hover:text-white"
                                    >
                                        Log in
                                    </Link>
                                )}
                            </nav>
                        </div>
                        <div className="flex flex-col gap-2 pt-5 text-[10px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
                            <span>
                                © {new Date().getFullYear()} Morrow. All rights
                                reserved.
                            </span>
                            <span>
                                Illustrative stories and pricing shown for
                                product preview.
                            </span>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
