import { Check, Circle } from 'lucide-react';
import { evaluatePasswordRules } from '../lib/password.js';

export default function PasswordRequirements({ password = '', className = '' }) {
  const rules = evaluatePasswordRules(password);

  return (
    <div
      className={`rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-xs ${className}`}
    >
      <p className="font-semibold text-neutral-700">
        Tu contraseña debe incluir:
      </p>
      <ul className="mt-1.5 grid gap-1 sm:grid-cols-2">
        {rules.map((rule) => (
          <li
            key={rule.key}
            className={`flex items-center gap-1.5 transition-colors ${
              rule.met ? 'font-medium text-emerald-700' : 'text-neutral-500'
            }`}
          >
            {rule.met ? (
              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
            ) : (
              <Circle className="h-3 w-3 shrink-0 text-neutral-400" aria-hidden="true" />
            )}
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
