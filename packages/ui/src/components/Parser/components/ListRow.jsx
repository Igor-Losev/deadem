export default function ListRow({ children, onClick = null, selected = false, style }) {
  return (
    <div
      className={selected ? 'list-row list-row-selected' : 'list-row'}
      onClick={onClick}
      style={onClick === null ? style : { ...style, cursor: 'pointer' }}
    >
      {children}
    </div>
  );
}
