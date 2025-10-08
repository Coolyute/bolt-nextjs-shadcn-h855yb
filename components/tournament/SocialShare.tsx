"use client";

import { Button } from "@/components/ui/button";
import { Twitter, Facebook, Send, Instagram, Copy, Share2 } from "lucide-react";
import { Match } from "@/types/tournament";
import { useToast } from "@/components/ui/use-toast";

interface SocialShareProps {
  match: Match;
}

export default function SocialShare({ match }: SocialShareProps) {
  const { toast } = useToast();

  const generateShareText = () => {
    return `${match.homeTeam.name} ${match.homeScore} - ${match.awayScore} ${match.awayTeam.name}`;
  };

  const shareToTwitter = () => {
    const text = generateShareText();
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const shareToFacebook = () => {
    const text = generateShareText();
    const url = `https://www.facebook.com/sharer/sharer.php?quote=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const shareToTelegram = () => {
    const text = generateShareText();
    const url = `https://t.me/share/url?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const copyToClipboard = async () => {
    const text = generateShareText();
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied to clipboard",
        description: "You can now paste the match result in Instagram",
      });
    } catch (err) {
      toast({
        title: "Failed to copy",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  const shareToInstagramStory = () => {
    // Note: This only works on mobile devices with Instagram app installed
    const text = generateShareText();
    // Using Instagram's deep linking
    const url = `instagram://story-camera`;
    
    // Try to open Instagram app
    window.location.href = url;
    
    // After a short delay, copy text to clipboard for easy pasting
    setTimeout(copyToClipboard, 500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={shareToTwitter}>
          <Twitter className="h-4 w-4 mr-2" />
          Tweet
        </Button>
        <Button variant="outline" size="sm" onClick={shareToFacebook}>
          <Facebook className="h-4 w-4 mr-2" />
          Facebook
        </Button>
        <Button variant="outline" size="sm" onClick={shareToTelegram}>
          <Send className="h-4 w-4 mr-2" />
          Telegram
        </Button>
      </div>
      
      <div className="flex flex-wrap gap-2">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={shareToInstagramStory}
          className="bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 border-none"
        >
          <Instagram className="h-4 w-4 mr-2" />
          Share to Instagram Story
        </Button>
        
        <Button variant="outline" size="sm" onClick={copyToClipboard}>
          <Copy className="h-4 w-4 mr-2" />
          Copy for Instagram
        </Button>
      </div>
    </div>
  );
}