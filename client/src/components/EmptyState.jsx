import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from './Card';
import Button from './Button';

export default function EmptyState({
  title = 'No prompts found',
  description = 'Try adjusting your search filters or create a new template.',
  icon = '🔍',
  actionLink,
  actionText,
}) {
  const navigate = useNavigate();

  return (
    <Card className="flex flex-col items-center justify-center text-center p-12 min-h-[300px]">
      <span className="text-4xl mb-4">{icon}</span>
      <h3 className="text-lg font-bold text-gray-200 mb-1">{title}</h3>
      <p className="text-xs text-dark-muted max-w-sm mb-6 leading-relaxed">{description}</p>
      {actionLink && actionText && (
        <Button onClick={() => navigate(actionLink)}>
          {actionText}
        </Button>
      )}
    </Card>
  );
}
