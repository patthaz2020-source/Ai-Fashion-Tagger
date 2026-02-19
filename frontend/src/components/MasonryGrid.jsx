export default function MasonryGrid({ children }) {
    return (
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 [column-fill:_balance]">
        {children}
      </div>
    );
  }
  