import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowUpRight, Flame, BookOpen, Clock, HelpCircle } from 'lucide-react';

const tags = ['All', 'Current Affairs 2026', 'Reasoning', 'Aptitude', 'General Studies', 'English'];

const initialTopics = [
  { id: 1, title: 'Current Affairs (National & International)', category: 'Current Affairs 2026', questions: 350, minutes: 45, searches: '12k searches today', difficulty: 'Medium' },
  { id: 2, title: 'Logical Reasoning (Syllogisms & Analogies)', category: 'Reasoning', questions: 220, minutes: 30, searches: '8.4k searches today', difficulty: 'Hard' },
  { id: 3, title: 'Quantitative Aptitude (Algebra & Geometry)', category: 'Aptitude', questions: 410, minutes: 60, searches: '15k searches today', difficulty: 'Hard' },
  { id: 4, title: 'Indian Polity (Constitutional Amendments)', category: 'General Studies', questions: 180, minutes: 25, searches: '6.2k searches today', difficulty: 'Medium' },
  { id: 5, title: 'Modern Indian History (Freedom Struggle)', category: 'General Studies', questions: 240, minutes: 30, searches: '5.1k searches today', difficulty: 'Easy' },
  { id: 6, title: 'English Vocabulary (Synonyms & Antonyms)', category: 'English', questions: 300, minutes: 20, searches: '9k searches today', difficulty: 'Easy' },
  { id: 7, title: 'Data Interpretation (Bar Charts & Tables)', category: 'Aptitude', questions: 150, minutes: 25, searches: '4.8k searches today', difficulty: 'Medium' },
  { id: 8, title: 'General Science (Physics & Chemistry)', category: 'General Studies', questions: 200, minutes: 30, searches: '3.5k searches today', difficulty: 'Medium' },
];

export default function TrendingTopics({ onTopicClick }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('All');

  // Handle filtering
  const filteredTopics = useMemo(() => {
    return initialTopics.filter((topic) => {
      const matchesSearch = topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            topic.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTag = selectedTag === 'All' || topic.category === selectedTag;
      return matchesSearch && matchesTag;
    });
  }, [searchQuery, selectedTag]);

  return (
    <section id="trending" className="py-20 bg-slate-50 border-t border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Block */}
        <div className="text-center space-y-4 max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 text-brand-orange text-xs font-bold uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5 fill-current" />
            <span>Trending Search Hub</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            What Aspirants Are Searching Right Now
          </h2>
          <p className="text-slate-600 text-base sm:text-lg font-medium">
            Jump directly into the most frequently searched practice topics and test categories trending over the last 24 hours.
          </p>
        </div>

        {/* Interactive Search Panel */}
        <div className="max-w-2xl mx-auto mb-8 relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5.5 w-5.5 text-slate-400" />
          </div>
          <input
            type="text"
            placeholder="Search topics (e.g. Algebra, Polity, English)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-200 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-orange/45 focus:border-brand-orange shadow-sm text-slate-800 text-base sm:text-lg font-medium transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-xs font-bold text-slate-400 hover:text-brand-orange transition-colors"
            >
              Clear
            </button>
          )}
        </div>

        {/* Tag Filters */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-12">
          {tags.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold tracking-wide border transition-all duration-200 cursor-pointer ${
                selectedTag === tag
                  ? 'bg-brand-orange text-white border-brand-orange shadow-glow-orange'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-brand-orange hover:text-brand-orange'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Topics Grid */}
        <motion.div 
          layout 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredTopics.map((topic) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25 }}
                key={topic.id}
                onClick={() => onTopicClick && onTopicClick(topic)}
                className="bg-white border border-slate-100 rounded-2xl p-5 hover-glow shadow-sm flex flex-col justify-between group cursor-pointer"
              >
                {/* Topic Metadata & Badge */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50 px-2 py-1 rounded">
                      {topic.category}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      topic.difficulty === 'Easy' ? 'bg-emerald-50 text-emerald-600' :
                      topic.difficulty === 'Medium' ? 'bg-amber-50 text-amber-600' :
                      'bg-rose-50 text-rose-600'
                    }`}>
                      {topic.difficulty}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="font-bold text-slate-800 text-base sm:text-lg group-hover:text-brand-orange transition-colors line-clamp-2">
                    {topic.title}
                  </h3>
                </div>

                {/* Bottom Details & Button */}
                <div className="mt-6 pt-4 border-t border-slate-50 space-y-4">
                  {/* Topic Stats */}
                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 font-semibold">
                    <div className="flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                      <span>{topic.questions} Qs</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{topic.minutes} Mins</span>
                    </div>
                  </div>

                  {/* CTA Launcher */}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-brand-orange font-bold flex items-center gap-1">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-brand-orange animate-pulse" />
                      {topic.searches}
                    </span>
                    
                    <button className="w-8 h-8 rounded-lg bg-orange-50 text-brand-orange group-hover:bg-brand-orange group-hover:text-white flex items-center justify-center transition-all duration-300 transform group-hover:rotate-45">
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Empty Search Result State */}
        {filteredTopics.length === 0 && (
          <div className="text-center py-16 bg-white border border-slate-100 rounded-3xl max-w-lg mx-auto shadow-sm">
            <HelpCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h4 className="font-extrabold text-slate-800 text-lg">No matching topics found</h4>
            <p className="text-slate-500 text-sm mt-1 px-4">
              We couldn't find anything matching "{searchQuery}". Try modifying your query or selecting another category tag.
            </p>
          </div>
        )}

      </div>
    </section>
  );
}
