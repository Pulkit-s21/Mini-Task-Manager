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
    <div>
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

      <input
        type="text"
        placeholder="Change Limit"
        className="border border-gray-500 text-center"
        value={limit}
        onChange={(e) => setLimit(Number(e.target.value))}
      />
    </div>
  )
}
