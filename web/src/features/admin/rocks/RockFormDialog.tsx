'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  CLASSIFICATION_LABELS,
  CLASSIFICATIONS,
  ROCK_STATUSES,
  type Rock,
  type RockDraft,
  rockDraftSchema,
  STATUS_LABELS,
} from '@/features/catalog/rock';
import { FormField } from './FormField';
import { RockImage } from './RockImage';

type RockFormDialogProps = {
  open: boolean;
  /** null abre el formulario vacío para agregar una roca. */
  rock: Rock | null;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus?: (event: Event) => void;
  /** Lanza un Error si el catálogo rechaza el cambio; el mensaje se muestra en el formulario. */
  onSubmit: (draft: RockDraft) => void;
};

export function RockFormDialog({
  open,
  rock,
  onOpenChange,
  onSubmit,
  onCloseAutoFocus,
}: RockFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl"
      >
        <DialogHeader>
          <DialogTitle className="text-xl">
            {rock ? `Editar ${rock.name}` : 'Agregar roca'}
          </DialogTitle>
          <DialogDescription>
            {rock
              ? 'Los cambios se ven de inmediato en el catálogo y en el dashboard.'
              : 'La roca queda registrada con la fecha de hoy y un ID derivado de su nombre.'}
          </DialogDescription>
        </DialogHeader>
        <RockForm key={rock?.id ?? 'nueva'} rock={rock} onSubmit={onSubmit} />
      </DialogContent>
    </Dialog>
  );
}

const EMPTY_DRAFT: Partial<RockDraft> = {
  name: '',
  description: '',
  composition: '',
  color: '',
  texture: '',
  formation: '',
  image: '',
  status: 'activa',
};

function toDraft(rock: Rock): RockDraft {
  const { id: _id, registeredAt: _registeredAt, ...draft } = rock;
  return draft;
}

function isValidImage(value: string | undefined): value is string {
  return rockDraftSchema.shape.image.safeParse(value).success;
}

type RockFormProps = { rock: Rock | null; onSubmit: (draft: RockDraft) => void };

function RockForm({ rock, onSubmit }: RockFormProps) {
  const formId = useId();
  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RockDraft>({
    resolver: zodResolver(rockDraftSchema),
    defaultValues: rock ? toDraft(rock) : EMPTY_DRAFT,
  });
  const [description = '', formation = '', image] = useWatch({
    control,
    name: ['description', 'formation', 'image'],
  });

  const ids = (name: keyof RockDraft) => ({
    id: `${formId}-${name}`,
    errorId: `${formId}-${name}-error`,
    helpId: `${formId}-${name}-help`,
  });
  const describe = (name: keyof RockDraft, help = false) => {
    const { id, errorId, helpId } = ids(name);
    const parts = [help ? helpId : null, errors[name] ? errorId : null].filter(Boolean);
    return {
      id,
      'aria-invalid': errors[name] ? true : undefined,
      'aria-describedby': parts.length > 0 ? parts.join(' ') : undefined,
    };
  };

  const submit = handleSubmit((draft) => {
    try {
      onSubmit(draft);
    } catch (error) {
      setError('root', {
        message: error instanceof Error ? error.message : 'No se pudo guardar la roca.',
      });
    }
  });

  return (
    <form noValidate onSubmit={submit} className="grid gap-5">
      {errors.root?.message && (
        <p
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {errors.root.message}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Nombre" {...ids('name')} error={errors.name?.message} wide>
          <Input {...register('name')} {...describe('name')} autoComplete="off" />
        </FormField>

        <FormField
          label="Clasificación"
          {...ids('classification')}
          error={errors.classification?.message}
        >
          <Controller
            control={control}
            name="classification"
            render={({ field }) => (
              <Select value={field.value ?? ''} onValueChange={field.onChange}>
                <SelectTrigger
                  ref={field.ref}
                  onBlur={field.onBlur}
                  className="h-9 w-full"
                  {...describe('classification')}
                >
                  <SelectValue placeholder="Elige una clasificación" />
                </SelectTrigger>
                <SelectContent>
                  {CLASSIFICATIONS.map((classification) => (
                    <SelectItem key={classification} value={classification}>
                      {CLASSIFICATION_LABELS[classification]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>

        <FormField label="Estado" {...ids('status')} error={errors.status?.message}>
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select value={field.value ?? ''} onValueChange={field.onChange}>
                <SelectTrigger
                  ref={field.ref}
                  onBlur={field.onBlur}
                  className="h-9 w-full"
                  {...describe('status')}
                >
                  <SelectValue placeholder="Elige un estado" />
                </SelectTrigger>
                <SelectContent>
                  {ROCK_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {STATUS_LABELS[status]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>

        <FormField label="Color" {...ids('color')} error={errors.color?.message}>
          <Input {...register('color')} {...describe('color')} />
        </FormField>

        <FormField label="Composición" {...ids('composition')} error={errors.composition?.message}>
          <Input {...register('composition')} {...describe('composition')} />
        </FormField>

        <FormField label="Textura" {...ids('texture')} error={errors.texture?.message} wide>
          <Textarea {...register('texture')} {...describe('texture')} rows={2} />
        </FormField>

        <FormField
          label="Descripción"
          {...ids('description')}
          error={errors.description?.message}
          counter={{ length: description.length, max: 600 }}
          wide
        >
          <Textarea {...register('description')} {...describe('description', true)} rows={4} />
        </FormField>

        <FormField
          label="Formación"
          {...ids('formation')}
          error={errors.formation?.message}
          counter={{ length: formation.length, max: 600 }}
          wide
        >
          <Textarea {...register('formation')} {...describe('formation', true)} rows={4} />
        </FormField>

        <FormField
          label="Imagen"
          {...ids('image')}
          error={errors.image?.message}
          help="Ruta local /rocks/archivo.webp o URL https"
          wide
        >
          <div className="flex items-start gap-3">
            <Input
              {...register('image')}
              {...describe('image', true)}
              autoComplete="off"
              spellCheck={false}
              className="font-mono"
            />
            {isValidImage(image) && (
              <RockImage
                key={image}
                src={image.trim()}
                alt="Vista previa de la imagen"
                size={48}
                className="size-12"
              />
            )}
          </div>
        </FormField>
      </div>

      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline" size="lg">
            Cancelar
          </Button>
        </DialogClose>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {rock ? 'Guardar cambios' : 'Agregar roca'}
        </Button>
      </DialogFooter>
    </form>
  );
}
