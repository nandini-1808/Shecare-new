"use client";

import React, { useState } from "react";
import { Users, Send, ShieldAlert, Sparkles, MessageCircle, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Post {
  id: string;
  nickname: string;
  topic: string;
  content: string;
  likes: number;
  commentsCount: number;
  time: string;
  liked?: boolean;
}

const FORUM_TOPICS = ["general", "pcos", "periods", "pregnancy", "mental_health", "nutrition"];

const MOCK_POSTS: Post[] = [
  {
    id: "1",
    nickname: "Starlight_21",
    topic: "pcos",
    content: "Hi sisters, I was diagnosed with PCOS last month. I've been feeling extremely fatigued and struggling with weight gain despite exercising regularly. Does anyone have core recommendations for dietary adjustments that actually made a difference for you?",
    likes: 24,
    commentsCount: 8,
    time: "2 hours ago",
    liked: false
  },
  {
    id: "2",
    nickname: "Hopeful_Mama",
    topic: "pregnancy",
    content: "Currently in my 8th week of pregnancy and struggling with severe morning sickness. Even the smell of plain tea triggers it. Any natural remedies or snacks that helped you survive the first trimester?",
    likes: 18,
    commentsCount: 12,
    time: "4 hours ago"
  },
  {
    id: "3",
    nickname: "CalmSpace",
    topic: "mental_health",
    content: "Just wanted to share a small win: I practiced progressive muscle relaxation (PMR) before bed last night as suggested by the HerCare AI Assistant, and I managed to sleep 7 hours straight for the first time in weeks! 💜",
    likes: 35,
    commentsCount: 4,
    time: "6 hours ago",
    liked: true
  }
];

export default function CommunityPage() {
  const [posts, setPosts] = useState<Post[]>(MOCK_POSTS);
  const [newPostContent, setNewPostContent] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("general");
  const [filterTopic, setFilterTopic] = useState("All");
  const [anonymous, setAnonymous] = useState(true);

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    const newPost: Post = {
      id: Date.now().toString(),
      nickname: anonymous ? `Anonymous_${Math.floor(100 + Math.random() * 900)}` : "Sakshi",
      topic: selectedTopic,
      content: newPostContent,
      likes: 0,
      commentsCount: 0,
      time: "Just now"
    };

    setPosts([newPost, ...posts]);
    setNewPostContent("");
  };

  const handleLike = (id: string) => {
    setPosts(posts.map(p => {
      if (p.id === id) {
        return {
          ...p,
          likes: p.liked ? p.likes - 1 : p.likes + 1,
          liked: !p.liked
        };
      }
      return p;
    }));
  };

  const filteredPosts = posts.filter(p => filterTopic === "All" || p.topic === filterTopic.toLowerCase());

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200/60 dark:border-slate-800/50">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white">
            Safe <span className="gradient-text-hercare">Community Forum</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Connect, share experiences, and receive support from other women. Always moderated by AI for safety.
          </p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-hercare-teal/10 text-hercare-teal border border-hercare-teal/20 text-xs font-bold shrink-0">
          <Sparkles className="h-4 w-4" />
          AI Moderated
        </div>
      </div>

      {/* Write Post */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/50"
      >
        <form onSubmit={handleCreatePost} className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Share your thoughts</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setAnonymous(!anonymous)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                  anonymous
                    ? "bg-hercare-purple/10 text-hercare-purple border-hercare-purple/20"
                    : "border-slate-200 text-slate-400"
                }`}
              >
                🕵️ Anonymous Mode: {anonymous ? "ON" : "OFF"}
              </button>
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none"
              >
                {FORUM_TOPICS.map(t => (
                  <option key={t} value={t}>{t.toUpperCase()}</option>
                ))}
              </select>
            </div>
          </div>

          <textarea
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
            placeholder="Ask a question or share your health journey story... AI will moderate for safety before posting."
            className="w-full h-24 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-sm focus:outline-none focus:border-hercare-purple resize-none"
          />

          <div className="flex justify-between items-center">
            <span className="text-[10px] text-slate-400 flex items-center gap-1">
              <AlertTriangle className="h-3.5 w-3.5" /> No medical diagnostics allowed
            </span>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl gradient-bg-hercare text-white text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5"
            >
              <Send className="h-3.5 w-3.5" />
              Post anonymously
            </button>
          </div>
        </form>
      </motion.div>

      {/* Filter Topics */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {["All", ...FORUM_TOPICS].map((topic) => (
          <button
            key={topic}
            onClick={() => setFilterTopic(topic)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              filterTopic === topic
                ? "gradient-bg-hercare text-white shadow-md shadow-hercare-purple/20"
                : "border border-slate-200 dark:border-slate-800 text-slate-500 hover:border-hercare-purple hover:text-hercare-purple"
            }`}
          >
            {topic.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Posts List */}
      <div className="space-y-4">
        {filteredPosts.map((post) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/50 space-y-3 text-left"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-hercare-purple/10 text-hercare-purple flex items-center justify-center font-bold text-[10px]">
                  {post.nickname.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{post.nickname}</span>
                  <span className="text-[10px] text-slate-400 block">{post.time}</span>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-400 uppercase">
                {post.topic}
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {post.content}
            </p>

            <div className="flex items-center gap-4 pt-3 border-t border-slate-200/30 dark:border-slate-800/30 text-xs">
              <button
                onClick={() => handleLike(post.id)}
                className={`flex items-center gap-1.5 font-bold transition-colors ${
                  post.liked ? "text-hercare-pink animate-pulse" : "text-slate-400 hover:text-hercare-pink"
                }`}
              >
                ❤️ {post.likes}
              </button>
              <button className="flex items-center gap-1.5 text-slate-400 hover:text-hercare-purple font-bold">
                💬 {post.commentsCount}
              </button>
              <button className="ml-auto text-[10px] text-slate-400 hover:text-red-500 font-semibold flex items-center gap-1">
                <ShieldAlert className="h-3.5 w-3.5" /> Report
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
