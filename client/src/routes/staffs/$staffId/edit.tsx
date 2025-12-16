import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/staffs/$staffId/edit')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/staffs/$staffId/edit"!</div>
}
