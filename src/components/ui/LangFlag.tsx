import { cn } from '@/lib/utils'
import flagAr from 'flag-icons/flags/4x3/sa.svg'
import flagCn from 'flag-icons/flags/4x3/cn.svg'
import flagDe from 'flag-icons/flags/4x3/de.svg'
import flagEs from 'flag-icons/flags/4x3/es.svg'
import flagFr from 'flag-icons/flags/4x3/fr.svg'
import flagGb from 'flag-icons/flags/4x3/gb.svg'
import flagIn from 'flag-icons/flags/4x3/in.svg'
import flagIt from 'flag-icons/flags/4x3/it.svg'
import flagJp from 'flag-icons/flags/4x3/jp.svg'
import flagKr from 'flag-icons/flags/4x3/kr.svg'
import flagPl from 'flag-icons/flags/4x3/pl.svg'
import flagPt from 'flag-icons/flags/4x3/pt.svg'
import flagRu from 'flag-icons/flags/4x3/ru.svg'
import flagTr from 'flag-icons/flags/4x3/tr.svg'
import flagUa from 'flag-icons/flags/4x3/ua.svg'

const FLAG_SRC: Record<string, string> = {
  ru: flagRu,
  gb: flagGb,
  de: flagDe,
  fr: flagFr,
  es: flagEs,
  it: flagIt,
  pt: flagPt,
  tr: flagTr,
  cn: flagCn,
  jp: flagJp,
  kr: flagKr,
  sa: flagAr,
  in: flagIn,
  ua: flagUa,
  pl: flagPl,
}

export function LangFlag({ country, className }: { country: string; className?: string }) {
  const src = FLAG_SRC[country]
  if (!src) return null
  return (
    <img
      src={src}
      alt=""
      className={cn('cfg-lang-flag', className)}
      loading="lazy"
      decoding="async"
      draggable={false}
    />
  )
}
