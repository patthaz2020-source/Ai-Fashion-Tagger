export default function ProbabilityTable({ data }) {
    return (
      <div className="mt-8 overflow-x-auto">
        <table className="w-full text-sm border">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 text-left">Label</th>
              <th className="p-2 text-left">Confidence</th>
            </tr>
          </thead>
          <tbody>
            {data.labels.map((label, i) => (
              <tr key={label} className="border-t">
                <td className="p-2">{label}</td>
                <td className="p-2">
                  <div className="w-full bg-gray-200 rounded">
                    <div
                      className="bg-black text-white text-xs px-1 rounded"
                      style={{ width: `${data.scores[i] * 100}%` }}
                    >
                      {(data.scores[i] * 100).toFixed(1)}%
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  