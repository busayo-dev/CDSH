import React, { useState } from 'react';
import {
  Trophy,
  Medal,
  Award,
  Star,
  Shield,
  Crown,
  BadgeCheck,
  // CircleStar,
  Square,
  Sparkle,
  Sparkles,
  // ChessQueen,
  // ChessKing,
  // ChessPawn,
  // ChessBishop,
  // ChessRook,
  Album,
  Atom,
  Anvil,
  Amphora,
  Box,
  ShieldCheck,
  Tag,
  Tags,
  Wallet,
  KeyRound,
  KeySquare,
  Hammer,
  GraduationCap,
  Lightbulb,
  SwatchBook,
  Ribbon,
  Gift,
  Watch,
  X,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Input } from '@/components/ui/input';

const ICON_OPTIONS = [
  { name: 'Trophy', icon: Trophy },
  { name: 'Medal', icon: Medal },
  { name: 'Award', icon: Award },
  { name: 'Star', icon: Star },
  { name: 'Shield', icon: Shield },
  { name: 'Crown', icon: Crown },
  { name: 'BadgeCheck', icon: BadgeCheck },
  // { name: 'CircleStar', icon: CircleStar },
  { name: 'Square', icon: Square },
  { name: 'Sparkle', icon: Sparkle },
  { name: 'Sparkles', icon: Sparkles },
  // { name: 'ChessQueen', icon: ChessQueen },
  // { name: 'ChessKing', icon: ChessKing },
  // { name: 'ChessPawn', icon: ChessPawn },
  // { name: 'ChessBishop', icon: ChessBishop },
  // { name: 'ChessRook', icon: ChessRook },
  { name: 'Album', icon: Album },
  { name: 'Atom', icon: Atom },
  { name: 'Anvil', icon: Anvil },
  { name: 'Amphora', icon: Amphora },
  { name: 'Box', icon: Box },
  { name: 'ShieldCheck', icon: ShieldCheck },
  { name: 'Tag', icon: Tag },
  { name: 'Tags', icon: Tags },
  { name: 'Wallet', icon: Wallet },
  { name: 'KeyRound', icon: KeyRound },
  { name: 'KeySquare', icon: KeySquare },
  { name: 'Hammer', icon: Hammer },
  { name: 'GraduationCap', icon: GraduationCap },
  { name: 'Lightbulb', icon: Lightbulb },
  { name: 'SwatchBook', icon: SwatchBook },
  { name: 'Ribbon', icon: Ribbon },
  { name: 'Gift', icon: Gift },
  { name: 'Watch', icon: Watch },
];

interface IconPickerProps {
  value: string;
  onChange: (iconName: string) => void;
  disabled?: boolean;
}

export default function IconPicker({ value, onChange, disabled = false }: IconPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const selectedOption = ICON_OPTIONS.find((opt) => opt.name === value);
  const SelectedIcon = selectedOption?.icon || Trophy;

  const filteredOptions = ICON_OPTIONS.filter((opt) =>
    opt.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="w-full justify-between"
          disabled={disabled}
        >
          <div className="flex items-center gap-2">
            <SelectedIcon className="w-4 h-4" />
            <span>{selectedOption?.name || 'Select icon'}</span>
          </div>
          <ChevronDown className="w-4 h-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-3" align="start">
        <div className="space-y-3">
          <Input
            placeholder="Search icons..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8"
          />
          <div className="grid grid-cols-6 gap-2 max-h-64 overflow-y-auto">
            {filteredOptions.map((option) => {
              const IconComponent = option.icon;
              const isSelected = value === option.name;
              return (
                <button
                  key={option.name}
                  onClick={() => {
                    onChange(option.name);
                    setOpen(false);
                    setSearch('');
                  }}
                  className={`p-2 rounded-lg border-2 transition-all flex items-center justify-center hover:bg-slate-50 ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                  title={option.name}
                >
                  <IconComponent className="w-5 h-5" />
                </button>
              );
            })}
          </div>
          {filteredOptions.length === 0 && (
            <div className="text-center py-4 text-sm text-slate-500">
              No icons found
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
