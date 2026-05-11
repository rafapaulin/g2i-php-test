<?php

namespace App\Http\Controllers;

use App\Services\ProductService;
use Illuminate\Http\Request;

class CheckoutController extends Controller
{
    public function __construct(private ProductService $products) {}

    public function index(Request $request)
    {
        $config = [
            'products' => $this->products->all()['products'],
            'stripePublishableKey' => config('stripe.publishable_key'),
            'urlParams' => [
                'f' => $request->query('f'),
                'l' => $request->query('l'),
                'e' => $request->query('e'),
                'static' => $request->boolean('static'),
            ],
        ];

        return view('checkout', ['config' => $config]);
    }

    public function return(Request $request)
    {
        return view('return', [
            'session_id' => $request->query('session_id'),
        ]);
    }
}
