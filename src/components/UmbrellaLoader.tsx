import Image from 'next/image'
import { embeddedAssets } from '@/lib/umbrella-assets'

export function UmbrellaLoader({
  detail,
  long = false,
  title,
}: {
  detail: string
  long?: boolean
  title: string
}) {
  return (
    <div className="loader" role="status" aria-live="polite">
      <div className="umbrella">
        <Image
          alt=""
          height={160}
          priority
          src={embeddedAssets.umbrellaMark}
          unoptimized
          width={160}
        />
      </div>
      <p>{title}</p>
      <span>{detail}</span>
      <div className={`progress ${long ? 'progress-long' : ''}`}>
        <b />
      </div>
    </div>
  )
}
