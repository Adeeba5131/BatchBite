import React, { useState, useEffect } from 'react';

const CountdownTimer = ({ deadline }) => {
  const calculateTimeLeft = () => {
    const diff = new Date(deadline) - new Date();
    if (diff <= 0) return null;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / 1000 / 60) % 60);

    return { days, hours, minutes };
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 60000); // refresh every minute

    return () => clearInterval(timer);
  }, [deadline]);

  if (!timeLeft) {
    return (
      <span className="badge bg-secondary text-white py-1 px-2 rounded-2">
        <i className="bi bi-clock-history me-1"></i> Cutoff Passed
      </span>
    );
  }

  return (
    <span className="countdown-pill" title="Order cutoff deadline">
      <i className="bi bi-stopwatch"></i>
      {timeLeft.days > 0 && `${timeLeft.days}d `}
      {timeLeft.hours}h {timeLeft.minutes}m left
    </span>
  );
};

export default CountdownTimer;
