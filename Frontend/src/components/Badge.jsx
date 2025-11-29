const Badge = ({ status }) => {
  const isCritical = status === 'Critical';
  
  return (
    <span
      className={`
        inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
        ${isCritical 
          ? 'bg-red-100 text-red-800' 
          : 'bg-emerald-100 text-emerald-800'
        }
      `}
    >
      {status}
    </span>
  );
};

export default Badge;

