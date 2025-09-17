import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard')({
  component: () => (
    <div className="p-2">
      <h3 className="text-2xl font-bold mb-4">Dashboard</h3>
      <p>This is the dashboard page, automatically generated as a route!</p>
      <div className="mt-4 p-4 bg-blue-50 rounded-lg">
        <h4 className="font-semibold mb-2">How it works:</h4>
        <ul className="list-disc list-inside space-y-1 text-sm">
          <li>Create a new .jsx file in <code className="bg-white px-1 rounded">src/routes/</code></li>
          <li>Export a Route using <code className="bg-white px-1 rounded">createFileRoute</code></li>
          <li>The file path becomes the URL path automatically</li>
          <li>Nested folders create nested routes</li>
        </ul>
      </div>
    </div>
  ),
})
