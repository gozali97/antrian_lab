<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAntrianRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'status' => [
                'sometimes',
                'in:menunggu,dipanggil,sedang_diperiksa,selesai,batal'
            ],
            'prioritas' => [
                'sometimes',
                'in:normal,urgent,emergency'
            ],
            'keluhan' => [
                'sometimes',
                'nullable',
                'string',
                'max:1000'
            ],
            'riwayat_penyakit' => [
                'sometimes',
                'nullable',
                'string',
                'max:1000'
            ],
            'alergi_obat' => [
                'sometimes',
                'nullable',
                'string',
                'max:500'
            ],
            'kontak_darurat_nama' => [
                'sometimes',
                'nullable',
                'string',
                'max:255'
            ],
            'kontak_darurat_telepon' => [
                'sometimes',
                'nullable',
                'string',
                'regex:/^[0-9+\-\s]+$/',
                'min:10',
                'max:15'
            ],
            'catatan_petugas' => [
                'sometimes',
                'nullable',
                'string',
                'max:1000'
            ]
        ];
    }

    /**
     * Get custom error messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'status.in' => 'Status harus salah satu dari: menunggu, dipanggil, sedang_diperiksa, selesai, batal.',
            'prioritas.in' => 'Prioritas harus normal, urgent, atau emergency.',
            'keluhan.max' => 'Keluhan maksimal 1000 karakter.',
            'riwayat_penyakit.max' => 'Riwayat penyakit maksimal 1000 karakter.',
            'alergi_obat.max' => 'Alergi obat maksimal 500 karakter.',
            'kontak_darurat_nama.max' => 'Nama kontak darurat maksimal 255 karakter.',
            'kontak_darurat_telepon.regex' => 'Format nomor telepon kontak darurat tidak valid.',
            'kontak_darurat_telepon.min' => 'Nomor telepon kontak darurat minimal 10 digit.',
            'kontak_darurat_telepon.max' => 'Nomor telepon kontak darurat maksimal 15 digit.',
            'catatan_petugas.max' => 'Catatan petugas maksimal 1000 karakter.'
        ];
    }

    /**
     * Get custom attributes for validator errors.
     *
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'status' => 'status',
            'prioritas' => 'prioritas',
            'keluhan' => 'keluhan',
            'riwayat_penyakit' => 'riwayat penyakit',
            'alergi_obat' => 'alergi obat',
            'kontak_darurat_nama' => 'nama kontak darurat',
            'kontak_darurat_telepon' => 'nomor telepon kontak darurat',
            'catatan_petugas' => 'catatan petugas'
        ];
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        // Clean phone number if provided
        if ($this->has('kontak_darurat_telepon')) {
            $this->merge([
                'kontak_darurat_telepon' => preg_replace('/[^0-9+\-]/', '', $this->kontak_darurat_telepon)
            ]);
        }
    }
}