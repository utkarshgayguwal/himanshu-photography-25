// Text logo until a real logo file exists. Swap the contents for an <img> later.
export default function Logo({ className = '' }) {
  return (
    <span className={`inline-flex flex-col leading-none ${className}`}>
      <span className="text-[1.45rem] font-[680] tracking-[-0.035em] sm:text-[1.6rem]">
        Himanshu<span className="text-sindoor">.</span>
      </span>
      <span className="mt-1 text-[0.8rem] font-[500] tracking-[0.01em] text-current/80">Photography 25</span>
    </span>
  )
}
