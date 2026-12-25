interface HeadingProps {
  title: string;
  description?: string;
}

export function Heading({ title, description }: HeadingProps) {
  return (
    <div>
      <h1 className='text-2xl font-bold tracking-tight text-balance'>{title}</h1>
      {description ? (
        <p className='text-muted-foreground mt-1 max-w-prose text-sm leading-relaxed'>
          {description}
        </p>
      ) : null}
    </div>
  );
}
