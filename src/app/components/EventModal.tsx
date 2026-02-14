import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Event, EventChoice } from '../types';
import { useUser } from '../context/UserContext';
import { AlertCircle, TrendingUp, TrendingDown, Zap } from 'lucide-react';

interface EventModalProps {
  event: Event;
  onClose: () => void;
}

export default function EventModal({ event, onClose }: EventModalProps) {
  const { handleEventChoice } = useUser();

  const handleChoice = (choice: EventChoice) => {
    handleEventChoice(event, choice);
    onClose();
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <DialogTitle className="text-2xl">{event.title}</DialogTitle>
              {event.amount && (
                <p className="text-sm text-gray-500">Amount: ${event.amount}</p>
              )}
            </div>
          </div>
          <DialogDescription className="text-base mt-4">
            {event.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 mt-6">
          <p className="text-sm font-medium text-gray-700">What will you do?</p>
          {event.choices?.map((choice) => (
            <button
              key={choice.id}
              onClick={() => handleChoice(choice)}
              className="w-full text-left p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all group"
            >
              <p className="font-medium mb-2">{choice.text}</p>
              <div className="flex gap-4 text-sm">
                {choice.impact.balance && (
                  <div className={`flex items-center gap-1 ${choice.impact.balance > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {choice.impact.balance > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    ${Math.abs(choice.impact.balance)} Balance
                  </div>
                )}
                {choice.impact.creditScore && (
                  <div className={`flex items-center gap-1 ${choice.impact.creditScore > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {choice.impact.creditScore > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    {choice.impact.creditScore} Credit
                  </div>
                )}
                {choice.impact.xp && (
                  <div className="flex items-center gap-1 text-purple-600">
                    <Zap className="w-4 h-4" />
                    +{choice.impact.xp} XP
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
