<?php

namespace App\Http\Requests;

use App\Models\Prestataire;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PrestataireRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // le rôle admin est vérifié par le middleware de la route
    }

    public function rules(): array
    {
        $prestataire = $this->route('prestataire');
        $compteId = $prestataire instanceof Prestataire ? $prestataire->user_id : null;

        return [
            'nom' => ['required', 'string', 'max:120'],
            'service' => ['required', Rule::in(Prestataire::SERVICES)],
            'telephone' => ['required', 'regex:/^0\d{9}$/'],
            'tarif' => ['required', 'integer', 'min:0'],
            'description' => ['nullable', 'string', 'max:2000'],
            'inclus' => ['nullable', 'string', 'max:1500'],
            'specialites' => ['nullable', 'string', 'max:1500'],
            'options' => ['nullable', 'string', 'max:1500'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'retirerPhoto' => ['nullable', 'boolean'],
            // compte de connexion optionnel
            'email' => ['nullable', 'email', 'max:150', Rule::unique('users', 'email')->ignore($compteId)],
            'motDePasse' => [
                'nullable', 'string', 'min:8',
                Rule::requiredIf(fn () => filled($this->input('email')) && !$compteId),
            ],
        ];
    }
}
