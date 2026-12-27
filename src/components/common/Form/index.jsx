import "./index.css";

export function Form({ className, ...props }) {
  return <form className={className ? "ds-form " + className : "ds-form"} {...props} />;
}
