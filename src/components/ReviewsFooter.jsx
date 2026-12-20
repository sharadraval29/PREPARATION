import React from 'react';
import { Star, GraduationCap, ArrowUpRight, MessageSquare, Heart } from 'lucide-react';

const testimonials = [
  {
    id: 1,
    name: 'Aniket Sharma',
    role: 'Cleared SSC CGL (Inspector, GST)',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
    quote: 'The real-time trending search topics feature let me focus on exactly what questions were being asked recently. The interface feels premium and the mock tests are 100% aligned with the actual exam difficulty.'
  },
  {
    id: 2,
    name: 'Sneha Patel',
    role: 'Cleared UPSC Civil Services (IAS, Rank 114)',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80',
    quote: 'Preparing for UPSC GS and CSAT can be overwhelming. GovExam Prep simplified this by giving me topic-wise analytics and highly accurate solutions. Highly recommend the free diagnostic mocks!'
  },
  {
    id: 3,
    name: 'Rohan Deshmukh',
    role: 'Cleared SBI PO (Probationary Officer)',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80',
    quote: 'The speed mock test series is exceptional. The quantitative and logical reasoning explanations are step-by-step and easy to follow. This platform helped me improve my speed by 25%.'
  }
];

export default function ReviewsFooter() {
  return (
    <section id="reviews" className="bg-slate-50 relative pt-20">
      
      {/* Testimonials Block */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        
        {/* Testimonials Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 text-brand-orange text-xs font-bold uppercase tracking-wider">
            <Heart className="w-3.5 h-3.5 fill-current" />
            <span>Success Stories</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Trusted by Over 50,000+ Successful Aspirants
          </h2>
          <p className="text-slate-600 text-base sm:text-lg font-medium">
            Hear directly from our alumni who cracked some of the nation's toughest government competitive examinations.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((test) => (
            <div 
              key={test.id} 
              className="bg-white border border-slate-200/60 rounded-3xl p-6 md:p-8 shadow-sm flex flex-col justify-between hover-glow"
            >
              {/* Rating and Quote */}
              <div className="space-y-4">
                <div className="flex items-center gap-1">
                  {[...Array(test.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-amber-500 fill-current" />
                  ))}
                </div>
                <p className="text-slate-600 font-medium text-sm sm:text-base leading-relaxed italic">
                  "{test.quote}"
                </p>
              </div>

              {/* Student Profile */}
              <div className="flex items-center gap-4 pt-6 border-t border-slate-100 mt-6">
                <img 
                  src={test.image} 
                  alt={test.name} 
                  className="w-12 h-12 rounded-full object-cover border-2 border-brand-orange/15 shadow-sm"
                  loading="lazy"
                />
                <div>
                  <h4 className="font-extrabold text-slate-800 text-sm sm:text-base">{test.name}</h4>
                  <p className="text-xs text-brand-orange font-bold">{test.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Block */}
      <footer className="dark-glass-panel text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8 pb-12 border-b border-slate-800">
            
            {/* Branding Column */}
            <div className="lg:col-span-2 space-y-6">
              <a href="#" className="flex items-center gap-2 group">
                <div className="w-10 h-10 rounded-xl bg-brand-orange flex items-center justify-center text-white">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-white">
                  GovExam <span className="text-brand-orange">Prep</span>
                </span>
              </a>
              <p className="text-slate-400 font-medium text-sm max-w-sm leading-relaxed">
                Elevate your government competitive examination preparation. Powered by deep analytics, live community trending topics, and mock papers.
              </p>
              
              {/* Social Media Links */}
              <div className="flex items-center gap-4">
                <a href="#" className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-brand-orange hover:text-white flex items-center justify-center transition-colors text-slate-400" aria-label="Twitter">
                  <svg className="w-4.5 h-4.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                </a>
                <a href="#" className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-brand-orange hover:text-white flex items-center justify-center transition-colors text-slate-400" aria-label="LinkedIn">
                  <svg className="w-4.5 h-4.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                  </svg>
                </a>
                <a href="#" className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-brand-orange hover:text-white flex items-center justify-center transition-colors text-slate-400" aria-label="YouTube">
                  <svg className="w-4.5 h-4.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.498 6.163a3.003 3.003 0 00-2.11-2.11C19.517 3.545 12 3.545 12 3.545s-7.517 0-9.388.508a3.003 3.003 0 00-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 002.11 2.11c1.871.508 9.388.508 9.388.508s7.517 0 9.388-.508a3.003 3.003 0 002.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                </a>
                <a href="#" className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-brand-orange hover:text-white flex items-center justify-center transition-colors text-slate-400" aria-label="GitHub">
                  <svg className="w-4.5 h-4.5" fill="currentColor" viewBox="0 0 24 24">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
                  </svg>
                </a>
              </div>
            </div>

            {/* Links Columns */}
            <div className="space-y-4">
              <h4 className="text-white font-bold text-sm tracking-wide uppercase">Quick Nav</h4>
              <ul className="space-y-2.5 text-slate-400 text-sm font-medium">
                <li><a href="#" className="hover:text-brand-orange transition-colors">Home</a></li>
                <li><a href="#trending" className="hover:text-brand-orange transition-colors">Popular Topics</a></li>
                <li><a href="#categories" className="hover:text-brand-orange transition-colors">Mock Tests</a></li>
                <li><a href="#" className="hover:text-brand-orange transition-colors">About Platform</a></li>
                <li><a href="#" className="hover:text-brand-orange transition-colors">Careers</a></li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="text-white font-bold text-sm tracking-wide uppercase">Categories</h4>
              <ul className="space-y-2.5 text-slate-400 text-sm font-medium">
                <li><a href="#categories" className="hover:text-brand-orange transition-colors">UPSC Civil Services</a></li>
                <li><a href="#categories" className="hover:text-brand-orange transition-colors">SSC CGL / CHSL</a></li>
                <li><a href="#categories" className="hover:text-brand-orange transition-colors">Banking PO / Clerk</a></li>
                <li><a href="#categories" className="hover:text-brand-orange transition-colors">Railway RRB NTPC</a></li>
                <li><a href="#categories" className="hover:text-brand-orange transition-colors">State PCS Exams</a></li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="text-white font-bold text-sm tracking-wide uppercase">Legal & Help</h4>
              <ul className="space-y-2.5 text-slate-400 text-sm font-medium">
                <li><a href="#" className="hover:text-brand-orange transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-brand-orange transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-brand-orange transition-colors">Refund Policy</a></li>
                <li><a href="#" className="hover:text-brand-orange transition-colors">Contact Support</a></li>
                <li><a href="#" className="hover:text-brand-orange transition-colors">Sitemap</a></li>
              </ul>
            </div>

          </div>

          {/* Copyright Area */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs sm:text-sm text-slate-500 font-semibold gap-4">
            <div>
              © 2026 GovExam Prep Inc. All rights reserved.
            </div>
            <div className="flex items-center gap-1 text-[11px] bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700/50">
              <span>Designed for excellence</span>
              <Heart className="w-3.5 h-3.5 text-brand-orange fill-current" />
              <span>with high accuracy.</span>
            </div>
          </div>
        </div>
      </footer>

    </section>
  );
}
