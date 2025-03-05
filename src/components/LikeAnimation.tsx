
import React, { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

export const LikeAnimation = () => {
  const [hearts, setHearts] = useState<{ id: number; x: number; y: number; size: number; opacity: number }[]>([]);
  
  useEffect(() => {
    // Create 10 hearts with random positions
    const newHearts = Array.from({ length: 10 }, (_, i) => ({
      id: i,
      x: Math.random() * 100, // Random x position (0-100%)
      y: Math.random() * 100, // Random y position (0-100%)
      size: Math.random() * 20 + 10, // Random size (10-30px)
      opacity: 1,
    }));
    
    setHearts(newHearts);
    
    // Start animation
    const interval = setInterval(() => {
      setHearts(prev => 
        prev.map(heart => ({
          ...heart,
          y: heart.y - 2, // Move up
          opacity: heart.opacity - 0.02, // Fade out
        }))
      );
    }, 50);
    
    // Clean up
    return () => clearInterval(interval);
  }, []);
  
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Center big heart pulse */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse z-10">
        <Heart className="h-20 w-20 text-red-500 fill-red-500" />
      </div>
      
      {/* Background glow effect */}
      <div className="absolute inset-0 bg-red-500/20 animate-pulse rounded-lg"></div>
      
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
