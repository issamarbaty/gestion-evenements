<?php

namespace App\Http\Requests;

use App\Models\Event;
use App\Models\Salle;
use Illuminate\Foundation\Http\FormRequest;

class SalleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // le rôle admin est vérifié par le middleware de la route
    }

    public function rules(): array
    {
        return [
            'nom' => ['required', 'string', 'max:120'],
            'capacite' => ['required', 'integer', 'min:1'],
            'adresse' => ['required', 'string', 'max:255'],
            'tarif' => ['required', 'integer', 'min:0'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'retirerPhoto' => ['nullable', 'boolean'],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($v) {
            $salle = $this->route('salle');
            if (!$salle instanceof Salle || $v->errors()->has('capacite')) {
                return;
            }
            $max = (int) Event::where('salle_id', $salle->id)->max('nb_invites');
            if ((int) $this->input('capacite') < $max) {
                $v->errors()->add('capacite', "Capacité trop basse : un événement prévoit {$max} invités.");
            }
        });
    }
}
