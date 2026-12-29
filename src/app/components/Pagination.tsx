export const Pagination = ({
  page,
  setPage,
  totalPages,
  limit,
  setLimit,
}: {
  page: number
  setPage: React.Dispatch<React.SetStateAction<number>>
  limit: number
  totalPages: number
  setLimit: React.Dispatch<React.SetStateAction<number>>
}) => {
  return (
    <div className="flex flex-col gap-2 items-center">
      <div className="flex gap-4">
        <button
          disabled={page === 1}
          onClick={() => setPage((prev) => prev - 1)}
        >
          Prev
        </button>
        <p>{page}</p>
        <button
          disabled={page >= totalPages}
          onClick={() => setPage((prev) => prev + 1)}
        >
          Next
        </button>
      </div>

      <div className="flex gap-2">
        Items per page:
        <input
          type="number"
          placeholder="Change Limit"
          className="border border-gray-500 text-center"
          value={limit}
          min="1"
          onChange={(e) => setLimit(Number(e.target.value))}
        />
      </div>
    </div>
  )
}
