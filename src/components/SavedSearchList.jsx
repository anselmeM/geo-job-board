import { Link } from 'react-router-dom'
import { Search, Trash2, Play, Clock } from 'lucide-react'
import { formatPostedDate } from '../utils/format'

export default function SavedSearchList({ searches, onDelete, onRun }) {
  if (!searches || searches.length === 0) {
    return null
  }

  return (
    <div className="bg-white rounded-2xl border border-secondary-200 p-4">
      <h3 className="font-mono text-xs uppercase tracking-wider text-secondary-600 mb-3 flex items-center gap-2">
        <Search className="w-4 h-4" />
        Saved Searches
      </h3>

      <div className="space-y-2">
        {searches.map((search) => (
          <div
            key={search.id}
            className="flex items-center justify-between p-3 bg-secondary-50 rounded-xl group"
          >
            <div className="flex-1 min-w-0">
              <p className="font-medium text-secondary-900 truncate">{search.name}</p>
              <p className="text-sm text-secondary-500 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatPostedDate(search.created_at)}
              </p>
            </div>

            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => onRun?.(search)}
                className="p-1.5 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded"
                title="Run search"
              >
                <Play className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDelete?.(search.id)}
                className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded"
                title="Delete search"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
