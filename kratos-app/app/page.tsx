import Link from 'next/link';

export default function Hero() {
  return (
    <section className="w-full py-32 px-6 text-center">
      <h1 className="text-5xl font-bold tracking-tight">
        Kratos Training Application
      </h1>

      <p className="mt-6 text-lg text-zinc-600">
        Train smarter, rest efficiently, and maximize your performance - all in one app.
      </p>

      <div className="mt-10">
        <Link href="/onboarding">
          <button className="rounded-full bg-black px-8 py-4 text-white text-lg hover:bg-red-800">
            Get Started
          </button>
        </Link>
      </div>
    </section>
  );
}