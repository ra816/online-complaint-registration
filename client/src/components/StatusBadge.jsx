const StatusBadge = ({ status }) => {
  const key = status.replace(/\s/g, "");
  return (
    <span className={`badge badge-${key}`}>
      <span className="badge-dot" />
      {status}
    </span>
  );
};

export default StatusBadge;
