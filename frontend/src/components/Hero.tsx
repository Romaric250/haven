'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Play, CalendarClock, TrendingUp, Users } from 'lucide-react';

const stats = [
	{ value: '52+',  label: 'Universities'   },
	{ value: '12k+', label: 'Active Students' },
	{ value: '98%',  label: 'Satisfaction'   },
	{ value: '4.9',  label: 'App Rating'     },
];

const avatars = [
	'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=80&h=80&fit=crop&crop=face',
	'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face',
	'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=80&h=80&fit=crop&crop=face',
	'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=face',
];

export default function Hero() {
	return (
		<section className="relative min-h-screen flex items-center pt-24 pb-16 overflow-hidden">
			{/* Background mesh gradient */}
			<div className="absolute inset-0 bg-gradient-to-br from-dark-300 via-dark-200 to-[#12072a]" />

			{/* Animated orbs */}
			<div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary-600/20 rounded-full blur-[120px] animate-float pointer-events-none" />
			<div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-secondary-600/20 rounded-full blur-[120px] animate-float-slow pointer-events-none" />
			<div className="absolute top-3/4 left-1/3 w-64 h-64 bg-blue-600/10 rounded-full blur-[100px] animate-float pointer-events-none" />

			{/* Grid overlay */}
			<div
				className="absolute inset-0 opacity-[0.04] pointer-events-none"
				style={{
					backgroundImage:
						'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
					backgroundSize: '60px 60px',
				}}
			/>

			<div className="section-container relative z-10 w-full">
				<div className="grid lg:grid-cols-2 gap-16 items-center">
					{/* ── Left ── */}
					<div className="space-y-8">
						{/* Badge */}
						<div className="inline-flex items-center bg-primary-500/15 border border-primary-500/25 rounded-full px-4 py-2 text-sm animate-pulse-glow">
							<span className="text-primary-200 font-medium">
								Trusted by 52+ Universities across Africa
							</span>
						</div>

						{/* Headline */}
						<h1 className="text-5xl md:text-6xl lg:text-[4.5rem] font-bold leading-[1.05] tracking-tight">
							Mental Wellness
							<br className="hidden sm:block" />
							for{' '}
							<span className="gradient-text animate-gradient bg-gradient-to-r from-primary-400 via-secondary-400 to-primary-300">
								Students
							</span>
							,{' '}
							<br className="hidden sm:block" />
							by Students
						</h1>

						{/* Sub */}
						<p className="text-lg text-white/70 max-w-lg leading-relaxed">
							Proactively manage your mental health with a supportive peer community,
							therapeutic tools, and certified counsellors — built for university life
							in Africa.
						</p>

						{/* CTAs */}
						<div className="flex flex-col sm:flex-row gap-4 pt-2">
							<Link
								href="/signup"
								className="btn-primary text-center text-base px-8 py-4"
							>
								Join the Movement
							</Link>
							<button className="btn-secondary flex items-center justify-center space-x-2 text-base px-8 py-4">
								<div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
									<Play className="w-3.5 h-3.5 fill-white ml-0.5" />
								</div>
								<span>Watch Demo</span>
							</button>
						</div>

						{/* Social proof row */}
						<div className="flex items-center space-x-4 pt-2">
							<div className="flex -space-x-3">
								{avatars.map((src, i) => (
									<div
										key={i}
										className="w-10 h-10 rounded-full border-2 border-dark-200 overflow-hidden relative ring-1 ring-primary-500/30"
									>
										<Image
											src={src}
											alt={`Student ${i + 1}`}
											fill
											className="object-cover"
										/>
									</div>
								))}
							</div>
							<p className="text-sm text-white/60">
								Loved by students across Africa
							</p>
						</div>
					</div>

					{/* ── Right ── */}
					<div className="relative lg:pl-8">
						{/* Glow ring */}
						<div className="absolute inset-4 bg-gradient-to-br from-primary-500/30 to-secondary-500/20 rounded-3xl blur-2xl" />

						<div className="relative card-glass p-3 rounded-3xl">
							{/* Main image */}
							<div className="relative aspect-[4/3] rounded-2xl overflow-hidden">
								<Image
									src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=900&h=675&fit=crop"
									alt="Students collaborating on campus"
									fill
									className="object-cover"
									priority
								/>
								<div className="absolute inset-0 bg-gradient-to-t from-dark-200/70 via-transparent to-transparent" />

								{/* Next Session Badge */}
								<div className="absolute top-4 right-4 bg-dark-100/80 backdrop-blur-md rounded-2xl px-4 py-3 flex items-center space-x-3 border border-white/10 shadow-xl">
									<div className="w-9 h-9 rounded-xl bg-primary-500/30 flex items-center justify-center">
										<CalendarClock className="w-4 h-4 text-primary-300" />
									</div>
									<div>
										<span className="text-white/50 block text-[11px] uppercase tracking-wider">
											Next Session
										</span>
										<span className="text-white font-semibold text-sm">
											Today, 4:00 PM
										</span>
									</div>
								</div>

								{/* Mood Badge */}
								<div className="absolute bottom-4 left-4 bg-dark-100/80 backdrop-blur-md border border-accent-green/30 rounded-2xl px-4 py-3 flex items-center space-x-3 shadow-xl">
									<div className="w-9 h-9 rounded-xl bg-accent-green/20 flex items-center justify-center">
										<TrendingUp className="w-4 h-4 text-accent-green" />
									</div>
									<div>
										<span className="text-white/50 block text-[11px] uppercase tracking-wider">
											Weekly Check-in
										</span>
										<span className="text-white font-semibold text-sm">
											Mood Improved ↑ 24%
										</span>
									</div>
								</div>

								{/* Active users badge */}
								<div className="absolute bottom-4 right-4 bg-dark-100/80 backdrop-blur-md border border-white/10 rounded-2xl px-4 py-3 flex items-center space-x-3 shadow-xl">
									<div className="w-9 h-9 rounded-xl bg-blue-500/20 flex items-center justify-center">
										<Users className="w-4 h-4 text-blue-400" />
									</div>
									<div>
										<span className="text-white font-semibold text-sm">2,400+</span>
										<span className="text-white/50 block text-[11px]">
											online now
										</span>
									</div>
								</div>
							</div>
						</div>

						{/* Stats row — below image card */}
						<div className="grid grid-cols-4 gap-3 mt-4">
							{stats.map(({ value, label }) => (
								<div
									key={label}
									className="card-glass rounded-2xl py-4 text-center"
								>
									<span className="text-xl font-bold gradient-text block">{value}</span>
									<p className="text-white/50 text-[11px] mt-0.5">{label}</p>
								</div>
							))}
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
