import { ArrowDownIcon, ArrowUpIcon, XIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ModuleResponse } from '@/api/generated/model';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type ModulePickerProps = {
  /** Every module that exists. */
  modules: ModuleResponse[];
  /** The chosen module ids, in order. */
  value: string[];
  onChange: (value: string[]) => void;
};

/** Choose a category's modules and put them in order. */
export function ModulePicker({ modules, value, onChange }: ModulePickerProps) {
  const { t } = useTranslation('trainingAdmin');
  const byId = new Map(modules.map((module) => [module.id, module]));
  const available = modules.filter((module) => !value.includes(module.id));

  const move = (index: number, offset: -1 | 1) => {
    const next = [...value];
    const [moved] = next.splice(index, 1);
    if (moved === undefined) return;
    next.splice(index + offset, 0, moved);
    onChange(next);
  };

  return (
    <Field>
      <FieldLabel htmlFor={available.length > 0 ? 'category-add-module' : undefined}>
        {t('form.modules')}
      </FieldLabel>
      {value.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('form.noModules')}</p>
      ) : (
        <ol className="divide-y rounded-lg border">
          {value.map((id, index) => {
            const title = byId.get(id)?.title ?? id;
            return (
              <li key={id} className="flex items-center gap-1 py-1 pr-1 pl-3">
                <span className="min-w-0 flex-1 truncate text-sm">{title}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={index === 0}
                  aria-label={t('form.moveUp', { title })}
                  onClick={() => {
                    move(index, -1);
                  }}
                >
                  <ArrowUpIcon aria-hidden />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={index === value.length - 1}
                  aria-label={t('form.moveDown', { title })}
                  onClick={() => {
                    move(index, 1);
                  }}
                >
                  <ArrowDownIcon aria-hidden />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={t('form.removeModule', { title })}
                  onClick={() => {
                    onChange(value.filter((other) => other !== id));
                  }}
                >
                  <XIcon aria-hidden />
                </Button>
              </li>
            );
          })}
        </ol>
      )}
      {available.length > 0 && (
        <Select
          // Always empty, so the select keeps showing its placeholder after each pick.
          value=""
          onValueChange={(id) => {
            onChange([...value, id]);
          }}
        >
          <SelectTrigger id="category-add-module">
            <SelectValue placeholder={t('form.addModule')} />
          </SelectTrigger>
          <SelectContent>
            {available.map((module) => (
              <SelectItem key={module.id} value={module.id}>
                {module.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </Field>
  );
}
