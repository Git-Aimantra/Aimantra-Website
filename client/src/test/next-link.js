const React = require("react");
const { useRouter } = require("./next-navigation");

const Link = React.forwardRef(function Link({ href, children, onClick, replace, scroll, ...rest }, ref) {
  const router = useRouter();
  return (
    <a
      ref={ref}
      href={typeof href === "string" ? href : "/"}
      onClick={(event) => {
        if (onClick) onClick(event);
        if (event.defaultPrevented) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        const dest = typeof href === "string" ? href : "/";
        if (replace) router.replace(dest);
        else router.push(dest);
      }}
      {...rest}
    >
      {children}
    </a>
  );
});

module.exports = Link;
module.exports.default = Link;
