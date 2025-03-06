
import React, { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

export const LikeAnimation = () => {
  const [hearts, setHearts] = useState<{ id: number; x: number; y: number; size: number; opacity: number; rotation: number }[]>([]);
  
  useEffect(() => {
    // Create 12 hearts with random positions
    const newHearts = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      x: Math.random() * 100, // Random x position (0-100%)
      y: Math.random() * 100, // Random y position (0-100%)
      size: Math.random() * 20 + 5, // Random size (5-25px)
      opacity: 1,
      rotation: Math.random() * 360, // Random rotation
    }));
    
    setHearts(newHearts);
    
    // Start animation
    const interval = setInterval(() => {
      setHearts(prev => 
        prev.map(heart => ({
          ...heart,
          y: heart.y - 1.5, // Move up
          x: heart.x + (Math.random() * 2 - 1) * 0.5, // Slight wobble
          opacity: heart.opacity - 0.02, // Fade out
          rotation: heart.rotation + Math.random() * 5, // Rotate slightly
        }))
      );
    }, 40);
    
    // Clean up
    return () => clearInterval(interval);
  }, []);
  
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-20">
      {/* Center big heart pulse */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse z-10">
        <Heart className="h-16 w-16 text-red-500 fill-red-500" />
      </div>
      
      {/* Background glow effect */}
      <div className="absolute inset-0 bg-red-500/10 animate-pulse rounded-lg"></div>
      
      {/* Floating small hearts */}
      {hearts.map(heart => (
        <div 
          key={heart.id}
          className={cn(
            "absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-1000 ease-out"
          )}
          style={{
            left: `${heart.x}%`,
            top: `${heart.y}%`,
            opacity: heart.opacity,
            transform: `translate(-50%, -50%) rotate(${heart.rotation}deg)`,
          }}
        >
          <Heart 
            className="text-red-500 fill-red-500" 
            style={{ width: `${heart.size}px`, height: `${heart.size}px` }} 
          />
        </div>
      ))}
    </div>
  );
};

// Component for the save button with animation
export const SaveButton = ({ 
  isSaved = false, 
  onSave,
  showAnimation = false,
  size = "md",
  className = ""
}: { 
  isSaved?: boolean; 
  onSave: (e?: React.MouseEvent) => void;  // Updated to accept an optional event parameter
  showAnimation?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}) => {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-6 w-6"
  };

  return (
    <div className="relative">
      {showAnimation && (
        <LikeAnimation />
      )}
      <button
        onClick={(e) => onSave(e)}  // Pass the event to onSave
        className={cn(
          "relative transition-transform duration-300 hover:scale-125 active:scale-90 z-10", 
          className
        )}
      >
        <Heart 
          className={cn(
            sizeClasses[size],
            isSaved ? "text-red-500 fill-red-500" : "text-gray-400 dark:text-gray-500", 
            "transition-colors hover:text-red-500"
          )} 
        />
      </button>
    </div>
  );
};

// Fix the type issue by ensuring onSave accepts an optional event parameter
export type SaveButtonProps = {
  isSaved?: boolean;
  onSave: (e?: React.MouseEvent) => void;  // Updated type definition
  showAnimation?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
};
