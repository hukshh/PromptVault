import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from './Card';
import { Heart, Bookmark, Eye, MessageSquare } from 'lucide-react';

export default function PromptCard({ prompt }) {
  const navigate = useNavigate();

  return (
    <Card
      hoverEffect
      onClick={() => navigate(`/prompt/${prompt.id}`)}
      className="cursor-pointer flex flex-col justify-between min-h-[240px] bg-dark-card border-dark-border/60 hover:border-brand-500/30 transition-all duration-300"
    >
      <div className="space-y-3">
        {/* Category Tag */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-block text-[10px] uppercase font-bold tracking-wider text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded-full">
            {prompt.category?.name || 'Category'}
          </span>
          <span className="text-[10px] text-dark-muted font-semibold">
            {new Date(prompt.createdAt).toLocaleDateString()}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-base font-extrabold text-gray-100 line-clamp-1 hover:text-brand-400 transition-colors">
          {prompt.title}
        </h3>

        {/* Description */}
        <p className="text-xs text-dark-muted line-clamp-3 leading-relaxed">
          {prompt.description}
        </p>

        {/* Associated Tags */}
        {prompt.promptTags && prompt.promptTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {prompt.promptTags.map((pt) => (
              <span
                key={pt.id}
                className="text-[9px] font-semibold bg-dark-border/40 text-gray-300 px-2 py-0.5 rounded-lg border border-dark-border/20"
              >
                #{pt.tag?.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer statistics */}
      <div className="flex items-center justify-between pt-4 mt-4 border-t border-dark-border/80">
        <span className="text-xs text-dark-muted font-medium truncate max-w-[120px]">
          By <span className="text-gray-300 font-semibold">{prompt.user?.name}</span>
        </span>
        <div className="flex items-center gap-3 text-dark-muted">
          <span className="flex items-center gap-1 text-[11px] font-semibold text-brand-400">
            <Heart className="w-3.5 h-3.5 fill-current text-brand-500" />
            {prompt._count?.likes || 0}
          </span>
          {prompt._count?.comments > 0 && (
            <span className="flex items-center gap-1 text-[11px] font-semibold">
              <MessageSquare className="w-3.5 h-3.5" />
              {prompt._count?.comments}
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}
