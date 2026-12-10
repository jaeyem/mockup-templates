/**
 * Full-screen template previews: no site header, footer or smooth scrolling, so the template
 * behaves exactly as it would on its own. The preview bar is part of the page.
 */
export default function PreviewLayout({ children }: LayoutProps<"/">) {
  return <main className="flex flex-1 flex-col">{children}</main>;
}
