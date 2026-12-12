import React from 'react';

/** Mensagem de validação abaixo de um campo (details do backend ou validação local). */
export default function FieldError({ message }) {
  if (!message) return null;
  return (
    <span role="alert" className="font-body text-body-sm text-light-error">
      {message}
    </span>
  );
}
