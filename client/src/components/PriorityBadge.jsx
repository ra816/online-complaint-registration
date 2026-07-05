const PriorityBadge = ({ priority }) => {
  return <span className={`badge badge-priority-${priority}`}>{priority} priority</span>;
};

export default PriorityBadge;
