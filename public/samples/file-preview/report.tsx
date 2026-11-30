import { FilePreview } from "@/components/blocks/file-preview"

export function Report({ url }: { url: string }) {
  return (
    <FilePreview
      source={url}
      name="quarterly-report.pdf"
      mimeType="application/pdf"
      onError={(error) => console.warn(error)}
    />
  )
}
