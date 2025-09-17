import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/about')({
  component: () => (
    <div className="p-2">
      <h3 className="text-2xl font-bold mb-4">About Page</h3>
      <p>This is the about page, automatically generated as a route!</p>
      <p className="mt-2">
        Route file: <code className="bg-gray-100 px-1 rounded">src/routes/about.jsx</code>
      </p>
    </div>
  ),
})
